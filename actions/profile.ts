"use server";

import { db } from "@/db";
import { 
  user as userTable, 
  goal as goalTable, 
  streak as streakTable, 
  focusSession as focusSessionTable, 
  label as labelTable, 
  focusGroup as focusGroupTable, 
  focusGroupMember as focusGroupMemberTable 
} from "@/db/schema";
import { auth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { ensureGoalAndStreak } from "@/lib/user";

// Helper to get active session
async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session || !session.user) {
    throw new Error("Unauthorized. Please log in.");
  }
  return session.user;
}

// 1. Check Username Availability
export async function checkUsernameAvailability(username: string) {
  try {
    const user = await getSessionUser();
    const cleanUsername = username.trim().toLowerCase();

    // Regex: alphanumeric and underscores only, 3-20 characters
    const usernameRegex = /^[a-z0-9_]{3,20}$/;
    if (!usernameRegex.test(cleanUsername)) {
      return { 
        available: false, 
        error: "Username must be 3-20 characters long and contain only lowercase letters, numbers, and underscores." 
      };
    }

    // Check if taken by another user
    const existing = await db
      .select()
      .from(userTable)
      .where(and(eq(userTable.username, cleanUsername), ne(userTable.id, user.id)));

    if (existing.length > 0) {
      return { available: false, error: "Username is already taken." };
    }

    return { available: true };
  } catch (error: any) {
    return { available: false, error: error.message || "Failed to check username." };
  }
}

// 2. Update Account Preferences
export async function updatePreferencesAction(data: {
  timezone?: string;
  language?: string;
  marketingEmails?: boolean;
  securityEmails?: boolean;
}) {
  try {
    const user = await getSessionUser();

    await db
      .update(userTable)
      .set({
        timezone: data.timezone,
        language: data.language,
        marketingEmails: data.marketingEmails,
        securityEmails: data.securityEmails,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, user.id));

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update preferences." };
  }
}

// 3. Reset All Data Action (Wipes all application telemetry, history, labels, groups & stats while keeping auth account)
export async function resetAllDataAction() {
  try {
    const user = await getSessionUser();
    const userId = user.id;

    // 1. Delete user focus sessions (telemetry, session logs, history)
    await db.delete(focusSessionTable).where(eq(focusSessionTable.userId, userId));

    // 2. Delete user custom focus labels
    await db.delete(labelTable).where(eq(labelTable.userId, userId));

    // 3. Delete group memberships for this user in groups created by other users
    await db
      .delete(focusGroupMemberTable)
      .where(eq(focusGroupMemberTable.userId, userId));

    // 4. Delete focus groups created by this user (cascade deletes member records for these groups)
    await db
      .delete(focusGroupTable)
      .where(eq(focusGroupTable.createdById, userId));

    // 5. Delete existing streak tracking
    await db
      .delete(streakTable)
      .where(eq(streakTable.userId, userId));

    // 6. Delete existing goals
    await db
      .delete(goalTable)
      .where(eq(goalTable.userId, userId));

    // 7. Reset live timer status & user preferences to defaults in user table
    await db
      .update(userTable)
      .set({
        isFocusing: false,
        focusingStartedAt: null,
        timezone: "UTC",
        language: "en",
        marketingEmails: false,
        securityEmails: true,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, userId));

    // 8. Re-initialize default goals (2h/day, 15h/week, 60h/month)
    await db.insert(goalTable).values({
      id: crypto.randomUUID(),
      userId,
      hoursPerDay: 2,
      hoursPerWeek: 15,
      hoursPerMonth: 60,
    });

    // 9. Re-initialize default streak (0 streak, 1 freeze count)
    await db.insert(streakTable).values({
      id: crypto.randomUUID(),
      userId,
      currentStreak: 0,
      longestStreak: 0,
      freezeCount: 1,
      freezeUsedThisMonth: false,
    });

    // 10. Revalidate all page routes to purge stale server caches
    revalidatePath("/dashboard");
    revalidatePath("/profile");
    revalidatePath("/timer");
    revalidatePath("/groups");
    revalidatePath("/leaderboard");

    return { success: true };
  } catch (error: any) {
    console.error("resetAllDataAction error:", error);
    return { success: false, error: error.message || "Failed to reset data." };
  }
}

// 1b. Update Profile (name & username)
export async function updateProfileAction(data: {
  name: string;
  username?: string;
}) {
  try {
    const user = await getSessionUser();
    const cleanName = data.name.trim();
    if (!cleanName) {
      return { success: false, error: "Full name is required." };
    }

    const cleanUsername = data.username?.trim().toLowerCase();
    if (cleanUsername && cleanUsername !== user.username) {
      const check = await checkUsernameAvailability(cleanUsername);
      if (!check.available) {
        return { success: false, error: check.error || "Username is not available." };
      }
    }

    await db
      .update(userTable)
      .set({
        name: cleanName,
        ...(cleanUsername ? { username: cleanUsername } : {}),
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, user.id));

    const supabase = await createClient();
    await supabase.auth.updateUser({
      data: { full_name: cleanName },
    });

    revalidatePath("/profile");
    revalidatePath("/dashboard");
    revalidatePath("/leaderboard");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update profile." };
  }
}

// 4. Delete Account (deletes user profile & app data via cascade, then signs out Supabase)
export async function deleteAccountAction() {
  try {
    const user = await getSessionUser();

    await db.delete(userTable).where(eq(userTable.id, user.id));

    const supabase = await createClient();
    await supabase.auth.signOut();

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete account." };
  }
}

// 5. Update Focus Goals
export async function updateGoalsAction(data: {
  hoursPerDay?: number;
  hoursPerWeek?: number;
  hoursPerMonth?: number;
}) {
  try {
    const user = await getSessionUser();
    await ensureGoalAndStreak(user.id);

    const hpDay = data.hoursPerDay !== undefined ? Number(data.hoursPerDay) : undefined;
    const hpWeek = data.hoursPerWeek !== undefined ? Number(data.hoursPerWeek) : undefined;
    const hpMonth = data.hoursPerMonth !== undefined ? Number(data.hoursPerMonth) : undefined;

    if (hpDay !== undefined && (isNaN(hpDay) || hpDay < 0 || hpDay > 24)) {
      return { success: false, error: "Hours per day must be between 0 and 24." };
    }
    if (hpWeek !== undefined && (isNaN(hpWeek) || hpWeek < 0 || hpWeek > 168)) {
      return { success: false, error: "Hours per week must be between 0 and 168." };
    }
    if (hpMonth !== undefined && (isNaN(hpMonth) || hpMonth < 0 || hpMonth > 744)) {
      return { success: false, error: "Hours per month must be between 0 and 744." };
    }

    const updateData: Record<string, any> = { updatedAt: new Date() };
    if (hpDay !== undefined) updateData.hoursPerDay = hpDay;
    if (hpWeek !== undefined) updateData.hoursPerWeek = hpWeek;
    if (hpMonth !== undefined) updateData.hoursPerMonth = hpMonth;

    await db
      .update(goalTable)
      .set(updateData)
      .where(eq(goalTable.userId, user.id));

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to update goals." };
  }
}
