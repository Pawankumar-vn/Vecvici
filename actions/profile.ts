"use server";

import { db } from "@/db";
import { user as userTable, account as accountTable, goal as goalTable } from "@/db/schema";
import { auth } from "@/lib/auth";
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

// 3. Request Email Change (uniqueness check + store pending state)
export async function requestEmailChangeAction(newEmail: string) {
  try {
    const user = await getSessionUser();
    const cleanEmail = newEmail.trim().toLowerCase();

    if (!cleanEmail) {
      return { success: false, error: "Email address is required." };
    }

    // Check if new email matches current email
    if (cleanEmail === user.email.toLowerCase()) {
      return { success: false, error: "New email must be different from your current email." };
    }

    // Check if another user has this email
    const existing = await db
      .select()
      .from(userTable)
      .where(eq(userTable.email, cleanEmail));

    if (existing.length > 0) {
      return { success: false, error: "This email address is already in use." };
    }

    // Set pendingEmail in database
    await db
      .update(userTable)
      .set({
        pendingEmail: cleanEmail,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, user.id));

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to request email change." };
  }
}

// 4. Cancel Email Change
export async function cancelEmailChangeAction() {
  try {
    const user = await getSessionUser();

    await db
      .update(userTable)
      .set({
        pendingEmail: null,
        updatedAt: new Date(),
      })
      .where(eq(userTable.id, user.id));

    revalidatePath("/profile");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to cancel email change." };
  }
}

// 5. Delete Account (validates password if email/password user, then deletes user)
export async function deleteAccountAction(password?: string) {
  try {
    const user = await getSessionUser();
    const reqHeaders = await headers();

    // Check linked accounts to see if user has a password (credential provider)
    const accounts = await db
      .select()
      .from(accountTable)
      .where(eq(accountTable.userId, user.id));
    
    const isCredentialUser = accounts.some((acc) => acc.providerId === "credential");

    // If they use email/password, they must provide and verify their password
    if (isCredentialUser) {
      if (!password) {
        return { success: false, error: "Password is required to confirm account deletion." };
      }

      try {
        const verified = await auth.api.verifyPassword({
          headers: reqHeaders,
          body: {
            password,
          },
        });
        if (!verified) {
          return { success: false, error: "Incorrect password." };
        }
      } catch (err) {
        return { success: false, error: "Incorrect password." };
      }
    }

    // Delete user using Better Auth API (will drop user, sessions, accounts, and notes due to cascade)
    await auth.api.deleteUser({
      headers: reqHeaders,
      body: {},
    });

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete account." };
  }
}

// 6. Update Focus Goals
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
