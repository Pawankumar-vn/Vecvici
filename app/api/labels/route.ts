import { auth } from "@/lib/auth";
import { db } from "@/db";
import { label } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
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
    console.error("Failed to sync user goal and streak in GET /api/labels:", err);
  }

  try {
    const labels = await db
      .select()
      .from(label)
      .where(eq(label.userId, userId))
      .orderBy(asc(label.createdAt));

    return NextResponse.json(labels);
  } catch (error) {
    console.error("GET /api/labels error:", error);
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
    let body;
    try {
      body = await req.json();
    } catch (err) {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }
    const { name, color } = body;
    const cleanName = name ? String(name).trim() : "";

    if (!cleanName) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }
    if (cleanName.length > 50) {
      return NextResponse.json({ error: "Label name must not exceed 50 characters." }, { status: 400 });
    }

    try {
      await ensureGoalAndStreak(userId);
    } catch (err) {
      console.error("Failed to sync user goal and streak in POST /api/labels:", err);
    }

    const newLabel = {
      id: crypto.randomUUID(),
      name: cleanName,
      color: color ?? "bg-accent",
      userId,
      createdAt: new Date(),
    };

    await db.insert(label).values(newLabel);

    return NextResponse.json(newLabel);
  } catch (error) {
    console.error("POST /api/labels error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
