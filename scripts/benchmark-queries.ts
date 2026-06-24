import { db } from "../db";
import { user, focusSession, account, streak } from "../db/schema";
import { eq, and, gte, sql } from "drizzle-orm";
import { getStartOfPeriodInUTC } from "../lib/timezone";
import { ensureGoalAndStreak } from "../lib/user";

const userId = "OwUzF8RvgzUw3hy6HuJf1rsAB3hehsyN";
const userTimezone = "UTC";

async function runBeforeProfile() {
  const start = performance.now();
  
  // Simulated unoptimized sequential profile queries
  await ensureGoalAndStreak(userId);
  
  const accounts = await db
    .select()
    .from(account)
    .where(eq(account.userId, userId));
    
  const streakRes = await db
    .select()
    .from(streak)
    .where(eq(streak.userId, userId))
    .limit(1);
    
  const todayStart = getStartOfPeriodInUTC("day", userTimezone);
  const weekStart = getStartOfPeriodInUTC("week", userTimezone);
  const monthStart = getStartOfPeriodInUTC("month", userTimezone);
  
  const todaySessions = await db.select().from(focusSession).where(and(eq(focusSession.userId, userId), gte(focusSession.completedAt, todayStart)));
  const weekSessions = await db.select().from(focusSession).where(and(eq(focusSession.userId, userId), gte(focusSession.completedAt, weekStart)));
  const monthSessions = await db.select().from(focusSession).where(and(eq(focusSession.userId, userId), gte(focusSession.completedAt, monthStart)));
  const allSessions = await db.select().from(focusSession).where(eq(focusSession.userId, userId));
  
  const userMonthlySec = monthSessions.reduce((acc, s) => acc + s.durationSec, 0);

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
    .where(sql`${userMonthlyAggregates.totalSec} > ${userMonthlySec}`);
    
  const end = performance.now();
  return end - start;
}

async function runAfterProfile() {
  const start = performance.now();
  const todayStart = getStartOfPeriodInUTC("day", userTimezone);
  const weekStart = getStartOfPeriodInUTC("week", userTimezone);
  const monthStart = getStartOfPeriodInUTC("month", userTimezone);

  const userMonthlyAggregates = db
    .select({
      userId: focusSession.userId,
      totalSec: sql<number>`sum(${focusSession.durationSec})::int`.as("total_sec"),
    })
    .from(focusSession)
    .where(gte(focusSession.completedAt, monthStart))
    .groupBy(focusSession.userId)
    .as("uma");

  await Promise.all([
    ensureGoalAndStreak(userId),
    db
      .select()
      .from(account)
      .where(eq(account.userId, userId)),
    db
      .select()
      .from(streak)
      .where(eq(streak.userId, userId))
      .limit(1),
    db
      .select({
        todaySec: sql<number>`coalesce(sum(case when completed_at >= ${todayStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        weekSec: sql<number>`coalesce(sum(case when completed_at >= ${weekStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        monthSec: sql<number>`coalesce(sum(case when completed_at >= ${monthStart.toISOString()} then duration_sec else 0 end), 0)::int`,
        lifetimeSec: sql<number>`coalesce(sum(duration_sec), 0)::int`,
      })
      .from(focusSession)
      .where(eq(focusSession.userId, userId)),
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
  
  const end = performance.now();
  return end - start;
}

async function main() {
  console.log("=== BENCHMARKING DATABASE QUERY LATENCIES ===");
  console.log("Running Profile page queries (5 runs)...");
  
  let beforeSum = 0;
  let afterSum = 0;
  for (let i = 0; i < 5; i++) {
    beforeSum += await runBeforeProfile();
    afterSum += await runAfterProfile();
  }
  
  console.log(`Before Optimization (Sequential): ${(beforeSum / 5).toFixed(2)}ms`);
  console.log(`After Optimization (Concurrent + Aggregated): ${(afterSum / 5).toFixed(2)}ms`);
  console.log(`Improvement: ${((beforeSum - afterSum) / beforeSum * 100).toFixed(1)}% faster`);
}

main().catch(console.error);
