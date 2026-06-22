import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusGroup, focusGroupMember } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: groupId } = await params;
  const currentUserId = session.user.id;

  try {
    let body;
    try {
      body = await req.json();
    } catch (err) {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }
    const { targetUserId } = body;

    if (!targetUserId) {
      return NextResponse.json({ error: "Target user ID is required" }, { status: 400 });
    }

    // 1. Fetch group
    const groupRes = await db
      .select()
      .from(focusGroup)
      .where(eq(focusGroup.id, groupId))
      .limit(1);

    const group = groupRes[0];
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    // 2. Verify current user is admin/creator of the group
    if (group.createdById !== currentUserId) {
      return NextResponse.json(
        { error: "Forbidden: Only the group creator can kick members" },
        { status: 403 }
      );
    }

    // Prevent creator from kicking themselves
    if (targetUserId === currentUserId) {
      return NextResponse.json(
        { error: "Bad Request: Creator cannot kick themselves." },
        { status: 400 }
      );
    }

    // 3. Delete target user's membership
    await db
      .delete(focusGroupMember)
      .where(
        and(
          eq(focusGroupMember.groupId, groupId),
          eq(focusGroupMember.userId, targetUserId)
        )
      );

    return NextResponse.json({
      success: true,
      message: "Member kicked successfully",
    });
  } catch (error) {
    console.error("POST /api/groups/[id]/kick error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
