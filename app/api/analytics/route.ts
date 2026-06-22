import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusSession, streak, user as userTable } from "@/db/schema";
import { eq, gte, sum, count, and, sql } from "drizzle-orm";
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

  try {
    await ensureGoalAndStreak(userId);
  } catch (err) {
    console.error("Failed to sync user goal and streak in GET /api/analytics:", err);
  }

  let userTimezone = "UTC";
  try {
    const userRes = await db
      .select({ timezone: userTable.timezone })
      .from(userTable)
      .where(eq(userTable.id, userId))
      .limit(1);
    if (userRes.length > 0) {
      userTimezone = userRes[0].timezone;
    }
  } catch (err) {
    console.error("Failed to fetch user timezone in GET /api/analytics:", err);
  }

  const todayStart = getStartOfPeriodInUTC("day", userTimezone);
  const weekStart = getStartOfPeriodInUTC("week", userTimezone);
  const monthStart = getStartOfPeriodInUTC("month", userTimezone);


  try {
    const [todayRes, weekRes, monthRes, allRes, streakRes] = await Promise.all([
      db
        .select({
          totalSec: sum(focusSession.durationSec),
          count: count(focusSession.id),
        })
        .from(focusSession)
        .where(
          and(
            eq(focusSession.userId, userId),
            gte(focusSession.completedAt, todayStart)
          )
        ),
      db
        .select({
          totalSec: sum(focusSession.durationSec),
          count: count(focusSession.id),
        })
        .from(focusSession)
        .where(
          and(
            eq(focusSession.userId, userId),
            gte(focusSession.completedAt, weekStart)
          )
        ),
      db
        .select({
          totalSec: sum(focusSession.durationSec),
          count: count(focusSession.id),
        })
        .from(focusSession)
        .where(
          and(
            eq(focusSession.userId, userId),
            gte(focusSession.completedAt, monthStart)
          )
        ),
      db
        .select({
          totalSec: sum(focusSession.durationSec),
          count: count(focusSession.id),
        })
        .from(focusSession)
        .where(eq(focusSession.userId, userId)),
      db
        .select()
        .from(streak)
        .where(eq(streak.userId, userId))
        .limit(1),
    ]);

    const today = todayRes[0] || { totalSec: null, count: 0 };
    const week = weekRes[0] || { totalSec: null, count: 0 };
    const month = monthRes[0] || { totalSec: null, count: 0 };
    const all = allRes[0] || { totalSec: null, count: 0 };
    const userStreak = streakRes[0];

    const todaySec = today.totalSec ? Number(today.totalSec) : 0;
    const weekSec = week.totalSec ? Number(week.totalSec) : 0;
    const monthSec = month.totalSec ? Number(month.totalSec) : 0;
    const allSec = all.totalSec ? Number(all.totalSec) : 0;
    const allCount = all.count ? Number(all.count) : 0;

    const avgSec = allCount > 0 ? Math.round(allSec / allCount) : 0;

    // Leaderboard rank calculation
    const userMonthlyAggregates = db
      .select({
        userId: focusSession.userId,
        totalSec: sql<number>`sum(${focusSession.durationSec})::int`.as("total_sec"),
      })
      .from(focusSession)
      .where(gte(focusSession.completedAt, monthStart))
      .groupBy(focusSession.userId)
      .as("uma");

    const aheadUsers = await db
      .select({
        count: sql<number>`count(*)::int`,
      })
      .from(userMonthlyAggregates)
      .where(sql`${userMonthlyAggregates.totalSec} > ${monthSec}`);

    const leaderboardRank = (aheadUsers[0]?.count || 0) + 1;
    const isGrandmaster = leaderboardRank <= 10 && monthSec > 0;
    const monthlyHours = parseFloat((monthSec / 3600).toFixed(1));

    return NextResponse.json({
      today: {
        time: fmtSec(todaySec),
        subtext: `${today.count} sessions`,
      },
      thisWeek: {
        time: fmtSec(weekSec),
        subtext: `${week.count} sessions`,
      },
      thisMonth: {
        time: fmtSec(monthSec),
        subtext: `${month.count} sessions`,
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
