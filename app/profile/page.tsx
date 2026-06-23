import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { 
  account as accountTable, 
  streak as streakTable, 
  focusSession as focusSessionTable 
} from "@/db/schema";
import { eq, and, gte, sql } from "drizzle-orm";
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
  // Retrieve the session on the server side
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Redirect if not logged in
  if (!session) {
    redirect("/signin");
  }

  // Redirect to verify-email if user's email is not verified
  if (!session.user.emailVerified) {
    redirect(`/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  const userId = session.user.id;

  // 1. Ensure goal and streak exist in DB
  try {
    await ensureGoalAndStreak(userId);
  } catch (err) {
    console.error("Failed to initialize user goal and streak in profile:", err);
  }

  // 2. Fetch provider accounts
  const accounts = await db
    .select()
    .from(accountTable)
    .where(eq(accountTable.userId, userId));

  const providers = accounts.map((acc) => acc.providerId);

  // 4. Fetch streaks
  const streakRes = await db
    .select()
    .from(streakTable)
    .where(eq(streakTable.userId, userId))
    .limit(1);
  const userStreak = streakRes[0] || { currentStreak: 0, longestStreak: 0, freezeCount: 1, freezeUsedThisMonth: false };

  // 5. Fetch focus session stats
  const userTimezone = session.user.timezone || "UTC";
  const todayStart = getStartOfPeriodInUTC("day", userTimezone);
  const weekStart = getStartOfPeriodInUTC("week", userTimezone);
  const monthStart = getStartOfPeriodInUTC("month", userTimezone);


  const [todaySessions, weekSessions, monthSessions, allSessions] = await Promise.all([
    db.select().from(focusSessionTable).where(and(eq(focusSessionTable.userId, userId), gte(focusSessionTable.completedAt, todayStart))),
    db.select().from(focusSessionTable).where(and(eq(focusSessionTable.userId, userId), gte(focusSessionTable.completedAt, weekStart))),
    db.select().from(focusSessionTable).where(and(eq(focusSessionTable.userId, userId), gte(focusSessionTable.completedAt, monthStart))),
    db.select().from(focusSessionTable).where(eq(focusSessionTable.userId, userId)),
  ]);

  const todayHours = parseFloat((todaySessions.reduce((acc, s) => acc + s.durationSec, 0) / 3600).toFixed(1));
  const weekHours = parseFloat((weekSessions.reduce((acc, s) => acc + s.durationSec, 0) / 3600).toFixed(1));
  const monthHours = parseFloat((monthSessions.reduce((acc, s) => acc + s.durationSec, 0) / 3600).toFixed(1));
  const lifetimeHours = parseFloat((allSessions.reduce((acc, s) => acc + s.durationSec, 0) / 3600).toFixed(1));

  // 6. Leaderboard rank calculation (Dynamic calculation using DB aggregates)
  const userMonthlySec = monthSessions.reduce((acc, s) => acc + s.durationSec, 0);

  const userMonthlyAggregates = db
    .select({
      userId: focusSessionTable.userId,
      totalSec: sql<number>`sum(${focusSessionTable.durationSec})::int`.as("total_sec"),
    })
    .from(focusSessionTable)
    .where(gte(focusSessionTable.completedAt, monthStart))
    .groupBy(focusSessionTable.userId)
    .as("uma");

  const aheadUsers = await db
    .select({
      count: sql<number>`count(*)::int`,
    })
    .from(userMonthlyAggregates)
    .where(sql`${userMonthlyAggregates.totalSec} > ${userMonthlySec}`);

  const leaderboardRank = (aheadUsers[0]?.count || 0) + 1;
  const isGrandmaster = leaderboardRank <= 10 && userMonthlySec > 0;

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

  return (
    <SettingsClient 
      userSession={session} 
      providers={providers} 
      profileStats={profileStats}
    />
  );
}
