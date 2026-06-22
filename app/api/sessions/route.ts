import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusSession, streak, user } from "@/db/schema";
import { and, eq, gte, lte, desc } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ensureGoalAndStreak } from "@/lib/user";
import { getMidnightInTimezone } from "@/lib/timezone";

export async function GET(req: Request) {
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
    console.error("Failed to sync user goal and streak in GET /api/sessions:", err);
  }

  try {
    const { searchParams } = new URL(req.url);
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    const conditions = [eq(focusSession.userId, userId)];
    if (from) {
      conditions.push(gte(focusSession.completedAt, new Date(from)));
    }
    if (to) {
      conditions.push(lte(focusSession.completedAt, new Date(to)));
    }

    const sessions = await db
      .select()
      .from(focusSession)
      .where(and(...conditions))
      .orderBy(desc(focusSession.completedAt))
      .limit(100);

    return NextResponse.json(sessions);
  } catch (error) {
    console.error("GET /api/sessions error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    const { labelId, labelName, durationSec } = await req.json();

    const duration = durationSec !== undefined ? Number(durationSec) : undefined;
    if (duration === undefined || isNaN(duration) || duration < 1 || duration > 86400) {
      return NextResponse.json({ error: "Invalid duration. Must be between 1 second and 24 hours (86400s)." }, { status: 400 });
    }

    const cleanLabelName = labelName ? String(labelName).trim() : "General";
    if (cleanLabelName.length > 50) {
      return NextResponse.json({ error: "Label name must not exceed 50 characters." }, { status: 400 });
    }

    try {
      await ensureGoalAndStreak(userId);
    } catch (err) {
      console.error("Failed to sync user goal and streak in POST /api/sessions:", err);
    }

    // Deduplicate concurrent logs within 5 seconds
    const fiveSecondsAgo = new Date(Date.now() - 5000);
    const existingRecentSession = await db
      .select()
      .from(focusSession)
      .where(
        and(
          eq(focusSession.userId, userId),
          gte(focusSession.completedAt, fiveSecondsAgo)
        )
      )
      .limit(1);

    if (existingRecentSession.length > 0) {
      return NextResponse.json(existingRecentSession[0]);
    }

    const newSession = {
      id: crypto.randomUUID(),
      userId,
      labelId: labelId || null,
      labelName: cleanLabelName,
      durationSec: duration,
      completedAt: new Date(),
    };

    await db.insert(focusSession).values(newSession);

    await updateStreak(userId);

    return NextResponse.json(newSession);
  } catch (error) {
    console.error("POST /api/sessions error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

async function updateStreak(userId: string) {
  // Fetch user timezone
  const userRes = await db
    .select({ timezone: user.timezone })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const userTimezone = userRes[0]?.timezone || "UTC";

  const streakRes = await db
    .select()
    .from(streak)
    .where(eq(streak.userId, userId))
    .limit(1);

  const todayMidnight = getMidnightInTimezone(new Date(), userTimezone);
  const yesterdayMidnight = getMidnightInTimezone(new Date(todayMidnight.getTime() - 12 * 60 * 60 * 1000), userTimezone);
  const dayBeforeYesterdayMidnight = getMidnightInTimezone(new Date(todayMidnight.getTime() - 36 * 60 * 60 * 1000), userTimezone);

  const userStreak = streakRes[0];
  const last = userStreak?.lastActiveDay ? new Date(userStreak.lastActiveDay) : null;
  const lastActiveTime = last ? getMidnightInTimezone(last, userTimezone).getTime() : null;

  // Already logged active day today, nothing to change.
  if (lastActiveTime === todayMidnight.getTime()) {
    return;
  }

  const isYesterday = lastActiveTime === yesterdayMidnight.getTime();
  const isDayAfterYesterday = lastActiveTime === dayBeforeYesterdayMidnight.getTime();

  if (!userStreak) {
    await db.insert(streak).values({
      id: crypto.randomUUID(),
      userId,
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDay: todayMidnight,
      freezeCount: 1,
      freezeUsedThisMonth: false,
    });
  } else {
    // Check if we need to reset monthly freeze status (new month since last update in user's timezone)
    const lastUpdated = userStreak.updatedAt ? new Date(userStreak.updatedAt) : new Date();
    const lastUpdatedString = lastUpdated.toLocaleString("en-US", { timeZone: userTimezone });
    const lastUpdatedTz = new Date(lastUpdatedString);
    const todayString = new Date().toLocaleString("en-US", { timeZone: userTimezone });
    const todayTz = new Date(todayString);

    const isNewMonth = lastUpdatedTz.getMonth() !== todayTz.getMonth() || lastUpdatedTz.getFullYear() !== todayTz.getFullYear();

    const currentFreezeCount = isNewMonth ? 1 : userStreak.freezeCount;
    let currentFreezeUsedThisMonth = isNewMonth ? false : userStreak.freezeUsedThisMonth;

    let newCurrentStreak = 1;

    if (isYesterday) {
      newCurrentStreak = userStreak.currentStreak + 1;
    } else if (isDayAfterYesterday && currentFreezeCount > 0 && !currentFreezeUsedThisMonth) {
      // User missed exactly 1 day (last active was 2 days ago), and freeze is available!
      newCurrentStreak = userStreak.currentStreak + 1;
      currentFreezeUsedThisMonth = true;
    }

    const newLongestStreak = Math.max(userStreak.longestStreak, newCurrentStreak);

    await db
      .update(streak)
      .set({
        currentStreak: newCurrentStreak,
        longestStreak: newLongestStreak,
        lastActiveDay: todayMidnight,
        freezeCount: currentFreezeCount,
        freezeUsedThisMonth: currentFreezeUsedThisMonth,
        updatedAt: new Date(),
      })
      .where(eq(streak.userId, userId));
  }
}

