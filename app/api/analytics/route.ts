import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusSession, streak } from "@/db/schema";
import { eq, gte, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ensureGoalAndStreak } from "@/lib/user";
import { getStartOfPeriodInUTC } from "@/lib/timezone";
import { formatSecondsToHoursMinutes } from "@/lib/format";

function fmtSec(sec: number | null): string {
  return formatSecondsToHoursMinutes(sec);
}

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const pageStart = performance.now();

  try {
    const userTimezone = session.user.timezone || "UTC";
    const todayStart = getStartOfPeriodInUTC("day", userTimezone);
    const weekStart = getStartOfPeriodInUTC("week", userTimezone);
    const monthStart = getStartOfPeriodInUTC("month", userTimezone);

    const dbStart = performance.now();

    // 1. Leaderboard ranking subquery
    const userMonthlyAggregates = db
      .select({
        userId: focusSession.userId,
        totalSec: sql<number>`sum(${focusSession.durationSec})::int`.as("total_sec"),
      })
      .from(focusSession)
      .where(gte(focusSession.completedAt, monthStart))
      .groupBy(focusSession.userId)
      .as("uma");

    // 2. Fetch everything in a single parallel step
    const [_, metricsRes, streakRes, aheadUsers] = await Promise.all([
      ensureGoalAndStreak(userId),
      db
        .select({
          todaySec: sql<number>`coalesce(sum(case when completed_at >= ${todayStart.toISOString()} then duration_sec else 0 end), 0)::int`,
          todayCount: sql<number>`count(case when completed_at >= ${todayStart.toISOString()} then 1 else null end)::int`,
          
          weekSec: sql<number>`coalesce(sum(case when completed_at >= ${weekStart.toISOString()} then duration_sec else 0 end), 0)::int`,
          weekCount: sql<number>`count(case when completed_at >= ${weekStart.toISOString()} then 1 else null end)::int`,
          
          monthSec: sql<number>`coalesce(sum(case when completed_at >= ${monthStart.toISOString()} then duration_sec else 0 end), 0)::int`,
          monthCount: sql<number>`count(case when completed_at >= ${monthStart.toISOString()} then 1 else null end)::int`,
          
          allSec: sql<number>`coalesce(sum(duration_sec), 0)::int`,
          allCount: sql<number>`count(id)::int`,
        })
        .from(focusSession)
        .where(eq(focusSession.userId, userId)),
      db
        .select()
        .from(streak)
        .where(eq(streak.userId, userId))
        .limit(1),
      db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(userMonthlyAggregates)
        .where(
          sql`total_sec > (
            SELECT coalesce(sum(duration_sec), 0)
            FROM focus_session
            WHERE user_id = ${userId} AND completed_at >= ${monthStart.toISOString()}
          )`
        ),
    ]);

    const dbEnd = performance.now();

    const metrics = metricsRes[0] || {
      todaySec: 0, todayCount: 0,
      weekSec: 0, weekCount: 0,
      monthSec: 0, monthCount: 0,
      allSec: 0, allCount: 0
    };

    const userStreak = streakRes[0];

    const todaySec = metrics.todaySec;
    const weekSec = metrics.weekSec;
    const monthSec = metrics.monthSec;
    const allSec = metrics.allSec;
    const allCount = metrics.allCount;

    const avgSec = allCount > 0 ? Math.round(allSec / allCount) : 0;

    const leaderboardRank = (aheadUsers[0]?.count || 0) + 1;
    const isGrandmaster = leaderboardRank <= 10 && monthSec > 0;
    const monthlyHours = parseFloat((monthSec / 3600).toFixed(1));

    const pageEnd = performance.now();
    console.log(
      `[ANALYTICS API PERF] DB Queries: ${(dbEnd - dbStart).toFixed(1)}ms | ` +
      `Total GET Request: ${(pageEnd - pageStart).toFixed(1)}ms`
    );

    return NextResponse.json({
      today: {
        time: fmtSec(todaySec),
        subtext: `${metrics.todayCount} sessions`,
      },
      thisWeek: {
        time: fmtSec(weekSec),
        subtext: `${metrics.weekCount} sessions`,
      },
      thisMonth: {
        time: fmtSec(monthSec),
        subtext: `${metrics.monthCount} sessions`,
      },
      total: {
        time: fmtSec(allSec),
        subtext: `${allCount} sessions`,
      },
      avg: { time: fmtSec(avgSec), subtext: "per session" },
      streak: {
        current: userStreak?.currentStreak ?? 0,
        longest: userStreak?.longestStreak ?? 0,
      },
      monthlyHours,
      isGrandmaster,
      leaderboardRank,
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
