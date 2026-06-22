import { auth } from "@/lib/auth";
import { db } from "@/db";
import { goal } from "@/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ensureGoalAndStreak } from "@/lib/user";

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
    console.error("Failed to sync user goal and streak in GET /api/goal:", err);
  }

  try {
    const goalRes = await db
      .select()
      .from(goal)
      .where(eq(goal.userId, userId))
      .limit(1);

    return NextResponse.json(goalRes[0] ?? { hoursPerDay: 2, hoursPerWeek: 15, hoursPerMonth: 60 });
  } catch (error) {
    console.error("GET /api/goal error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    let body;
    try {
      body = await req.json();
    } catch (err) {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }

    const { hoursPerDay, hoursPerWeek, hoursPerMonth } = body;

    const hpDay = hoursPerDay !== undefined ? Number(hoursPerDay) : undefined;
    const hpWeek = hoursPerWeek !== undefined ? Number(hoursPerWeek) : undefined;
    const hpMonth = hoursPerMonth !== undefined ? Number(hoursPerMonth) : undefined;

    if (hpDay !== undefined && (isNaN(hpDay) || hpDay < 0 || hpDay > 24)) {
      return NextResponse.json({ error: "Hours per day must be between 0 and 24." }, { status: 400 });
    }
    if (hpWeek !== undefined && (isNaN(hpWeek) || hpWeek < 0 || hpWeek > 168)) {
      return NextResponse.json({ error: "Hours per week must be between 0 and 168." }, { status: 400 });
    }
    if (hpMonth !== undefined && (isNaN(hpMonth) || hpMonth < 0 || hpMonth > 744)) {
      return NextResponse.json({ error: "Hours per month must be between 0 and 744." }, { status: 400 });
    }

    try {
      await ensureGoalAndStreak(userId);
    } catch (err) {
      console.error("Failed to sync user goal and streak in PATCH /api/goal:", err);
    }

    const existing = await db
      .select()
      .from(goal)
      .where(eq(goal.userId, userId))
      .limit(1);

    if (existing.length === 0) {
      const newGoal = {
        id: crypto.randomUUID(),
        userId,
        hoursPerDay: hpDay ?? 2,
        hoursPerWeek: hpWeek ?? 15,
        hoursPerMonth: hpMonth ?? 60,
        updatedAt: new Date(),
      };
      await db.insert(goal).values(newGoal);
      return NextResponse.json(newGoal);
    } else {
      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (hpDay !== undefined) updateData.hoursPerDay = hpDay;
      if (hpWeek !== undefined) updateData.hoursPerWeek = hpWeek;
      if (hpMonth !== undefined) updateData.hoursPerMonth = hpMonth;

      await db
        .update(goal)
        .set(updateData)
        .where(eq(goal.userId, userId));

      return NextResponse.json({ ...existing[0], ...updateData });
    }
  } catch (error) {
    console.error("PATCH /api/goal error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
