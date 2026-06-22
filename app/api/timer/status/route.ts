import { auth } from "@/lib/auth";
import { db } from "@/db";
import { user } from "@/db/schema";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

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
    const { isFocusing } = body;

    await db
      .update(user)
      .set({
        isFocusing: !!isFocusing,
        focusingStartedAt: isFocusing ? new Date() : null,
      })
      .where(eq(user.id, userId));

    return NextResponse.json({ success: true, isFocusing: !!isFocusing });
  } catch (error) {
    console.error("POST /api/timer/status error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
