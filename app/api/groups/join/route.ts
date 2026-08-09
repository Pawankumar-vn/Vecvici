import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusGroup, focusGroupMember } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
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
    } catch {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }
    const { groupId, inviteCode } = body;

    let targetGroup = null;

    if (inviteCode) {
      // Find group by invite code (case insensitive or exact)
      const code = inviteCode.trim().toUpperCase();
      const res = await db
        .select()
        .from(focusGroup)
        .where(eq(focusGroup.inviteCode, code))
        .limit(1);
      targetGroup = res[0] || null;
    } else if (groupId) {
      // Find group by ID
      const res = await db
        .select()
        .from(focusGroup)
        .where(eq(focusGroup.id, groupId))
        .limit(1);
      targetGroup = res[0] || null;

      // Prevent joining private group without invite code
      if (targetGroup?.isPrivate) {
        return NextResponse.json(
          { error: "Invite code required for private groups" },
          { status: 400 }
        );
      }
    }

    if (!targetGroup) {
      return NextResponse.json(
        { error: "Group not found. Please verify the code/ID." },
        { status: 404 }
      );
    }

    // Check if already a member
    const existing = await db
      .select()
      .from(focusGroupMember)
      .where(
        and(
          eq(focusGroupMember.groupId, targetGroup.id),
          eq(focusGroupMember.userId, userId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({
        success: true,
        groupId: targetGroup.id,
        message: "Already a member",
      });
    }

    // Enforce limit: Maximum 3 joined public/external groups (where createdById != userId)
    if (targetGroup.createdById !== userId) {
      const userJoinedGroups = await db
        .select({ id: focusGroupMember.id })
        .from(focusGroupMember)
        .innerJoin(focusGroup, eq(focusGroupMember.groupId, focusGroup.id))
        .where(
          and(
            eq(focusGroupMember.userId, userId),
            ne(focusGroup.createdById, userId)
          )
        );

      if (userJoinedGroups.length >= 3) {
        return NextResponse.json(
          { error: "Maximum limit reached. You can only join up to 3 public groups." },
          { status: 400 }
        );
      }
    }

    // Add membership
    await db.insert(focusGroupMember).values({
      id: crypto.randomUUID(),
      groupId: targetGroup.id,
      userId,
      joinedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      groupId: targetGroup.id,
      message: "Successfully joined the group",
    });
  } catch (error) {
    console.error("POST /api/groups/join error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
