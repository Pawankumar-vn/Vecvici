import { auth } from "@/lib/auth";
import { db } from "@/db";
import { label } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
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
    const { name } = body;
    const cleanName = name ? String(name).trim() : "";

    if (!cleanName) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }
    if (cleanName.length > 50) {
      return NextResponse.json({ error: "Label name must not exceed 50 characters." }, { status: 400 });
    }

    await db
      .update(label)
      .set({ name: cleanName })
      .where(and(eq(label.id, id), eq(label.userId, userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("PATCH /api/labels/[id] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    const deleted = await db
      .delete(label)
      .where(and(eq(label.id, id), eq(label.userId, userId)))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Label not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/labels/[id] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
