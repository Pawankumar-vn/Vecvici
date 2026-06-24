import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { 
  account as accountTable, 
  streak as streakTable, 
  focusSession as focusSessionTable 
} from "@/db/schema";
import { eq, gte, sql } from "drizzle-orm";
import SettingsClient from "@/components/SettingsClient";
import { ensureGoalAndStreak } from "@/lib/user";
import { getStartOfPeriodInUTC } from "@/lib/timezone";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile & Focus Preferences",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

export default async function ProfilePage() {
  const pageStart = performance.now();

  // Retrieve the session on the server side
  const sessionStart = performance.now();
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const sessionEnd = performance.now();

  // Redirect if not logged in
  if (!session) {
    redirect("/signin");
  }

  // Redirect to verify-email if user's email is not verified
  if (!session.user.emailVerified) {
    redirect(`/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  const userId = session.user.id;
  const userTimezone = session.user.timezone || "UTC";
  const todayStart = getStartOfPeriodInUTC("day", userTimezone);
  const weekStart = getStartOfPeriodInUTC("week", userTimezone);
  const monthStart = getStartOfPeriodInUTC("month", userTimezone);

  const dbStart = performance.now();

  // 1. Leaderboard subquery schema for user comparison
  const userMonthlyAggregates = db
    .select({
      userId: focusSessionTable.userId,
      totalSec: sql<number>`sum(${focusSessionTable.durationSec})::int`.as("total_sec"),
    })
    .from(focusSessionTable)
    .where(gte(focusSessionTable.completedAt, monthStart))
    .groupBy(focusSessionTable.userId)
    .as("uma");

  // Run all database calls concurrently to reduce round-trip latencies
  const [_, accounts, streakRes, sessionStatsRes, aheadUsers] = await Promise.all([
    ensureGoalAndStreak(userId),
    db
      .select()
      .from(accountTable)
      .where(eq(accountTable.userId, userId)),
    db
      .select()
      .from(streakTable)
      .where(eq(streakTable.userId, userId))
      .limit(1),
    db
      .select({
        todaySec: sql<number>`coalesce(sum(case when completed_at >= ${todayStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        weekSec: sql<number>`coalesce(sum(case when completed_at >= ${weekStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        monthSec: sql<number>`coalesce(sum(case when completed_at >= ${monthStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        lifetimeSec: sql<number>`coalesce(sum(duration_sec), 0)::int`,
      })
      .from(focusSessionTable)
      .where(eq(focusSessionTable.userId, userId)),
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

  const providers = accounts.map((acc) => acc.providerId);
  const userStreak = streakRes[0] || {
    currentStreak: 0,
    longestStreak: 0,
    freezeCount: 1,
    freezeUsedThisMonth: false,
  };

  const stats = sessionStatsRes[0] || { todaySec: 0, weekSec: 0, monthSec: 0, lifetimeSec: 0 };
  const todayHours = parseFloat((stats.todaySec / 3600).toFixed(1));
  const weekHours = parseFloat((stats.weekSec / 3600).toFixed(1));
  const monthHours = parseFloat((stats.monthSec / 3600).toFixed(1));
  const lifetimeHours = parseFloat((stats.lifetimeSec / 3600).toFixed(1));

  const leaderboardRank = (aheadUsers[0]?.count || 0) + 1;
  const isGrandmaster = leaderboardRank <= 10 && stats.monthSec > 0;

  const profileStats = {
    todayHours,
    weekHours,
    monthHours,
    lifetimeHours,
    streak: {
      currentStreak: userStreak.currentStreak,
      longestStreak: userStreak.longestStreak,
      freezeCount: userStreak.freezeCount,
      freezeUsedThisMonth: !!userStreak.freezeUsedThisMonth,
    },
    leaderboardRank,
    isGrandmaster,
  };

  const pageEnd = performance.now();
  console.log(
    `[PROFILE PAGE PERF] Session retrieve: ${(sessionEnd - sessionStart).toFixed(1)}ms | ` +
    `DB Queries concurrent run: ${(dbEnd - dbStart).toFixed(1)}ms | ` +
    `Total server execution: ${(pageEnd - pageStart).toFixed(1)}ms`
  );

  return (
    <SettingsClient 
      userSession={session} 
      providers={providers} 
      profileStats={profileStats}
    />
  );
}

