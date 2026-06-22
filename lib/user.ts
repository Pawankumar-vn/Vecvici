import { db } from "@/db";
import * as schema from "@/db/schema";

// Global cache to prevent redundant database checks for user initialization across HMR hot-reloads in dev
const globalForUserCache = globalThis as unknown as {
  initializedUsers: Set<string> | undefined;
};

if (!globalForUserCache.initializedUsers) {
  globalForUserCache.initializedUsers = new Set<string>();
}

const initializedUsers = globalForUserCache.initializedUsers;

/**
 * Ensures that a goal and a streak row exist in the database for the given userId.
 * This is called lazily on any telemetry API query/mutation to initialize them if missing.
 */
export async function ensureGoalAndStreak(userId: string) {
  // If the user's initial state is already cached in memory, return instantly (0ms, 0 DB roundtrips)
  if (initializedUsers.has(userId)) {
    return;
  }

  try {
    // Perform both insert operations concurrently using onConflictDoNothing to avoid SELECT queries.
    // This reduces the maximum network roundtrips to 1 instead of 4 sequential queries.
    await Promise.all([
      db
        .insert(schema.goal)
        .values({
          id: crypto.randomUUID(),
          userId,
          hoursPerDay: 2,
          hoursPerWeek: 15,
          hoursPerMonth: 60,
        })
        .onConflictDoNothing(),
      db
        .insert(schema.streak)
        .values({
          id: crypto.randomUUID(),
          userId,
          currentStreak: 0,
          longestStreak: 0,
          freezeCount: 1,
          freezeUsedThisMonth: false,
        })
        .onConflictDoNothing(),
    ]);

    // Cache the initialization state to avoid future queries for this user in this runtime instance
    initializedUsers.add(userId);
  } catch (error) {
    console.error("Error in ensureGoalAndStreak:", error);
    throw error;
  }
}
