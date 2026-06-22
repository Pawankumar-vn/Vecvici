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
  const userId = session.user.id;

  try {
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

    // 2. If the user is the admin (creator), leaving will delete the group
    if (group.createdById === userId) {
      await db.delete(focusGroup).where(eq(focusGroup.id, groupId));
      return NextResponse.json({
        success: true,
        message: "As the creator, leaving has deleted the group.",
        deleted: true,
      });
    }

    // 3. Otherwise, delete the member's record
    await db
      .delete(focusGroupMember)
      .where(
        and(
          eq(focusGroupMember.groupId, groupId),
          eq(focusGroupMember.userId, userId)
        )
      );

    return NextResponse.json({
      success: true,
      message: "Successfully left the group",
      deleted: false,
    });
  } catch (error) {
    console.error("POST /api/groups/[id]/leave error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
