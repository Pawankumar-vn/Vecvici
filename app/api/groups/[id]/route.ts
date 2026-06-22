import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusGroup, focusGroupMember, focusSession, streak, user } from "@/db/schema";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(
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
    // 1 & 2. Verify group exists and user is a member in parallel
    const [groupRes, membership] = await Promise.all([
      db
        .select()
        .from(focusGroup)
        .where(eq(focusGroup.id, groupId))
        .limit(1),
      db
        .select()
        .from(focusGroupMember)
        .where(
          and(
            eq(focusGroupMember.groupId, groupId),
            eq(focusGroupMember.userId, userId)
          )
        )
        .limit(1)
    ]);
    
    const group = groupRes[0];
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 });
    }

    if (membership.length === 0) {
      return NextResponse.json(
        { error: "Forbidden: You are not a member of this group" },
        { status: 403 }
      );
    }

    // 3. Fetch all members details
    const membersRes = await db
      .select({
        id: user.id,
        name: user.name,
        username: user.username,
        isFocusing: user.isFocusing,
        focusingStartedAt: user.focusingStartedAt,
      })
      .from(focusGroupMember)
      .innerJoin(user, eq(focusGroupMember.userId, user.id))
      .where(eq(focusGroupMember.groupId, groupId));

    if (membersRes.length === 0) {
      return NextResponse.json({ group, members: [], live: [] });
    }

    const memberIds = membersRes.map((m) => m.id);

    // 4, 5 & 6. Fetch streaks, all time stats, and monthly stats in parallel
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [streaks, allTimeSessions, monthlySessions] = await Promise.all([
      db
        .select()
        .from(streak)
        .where(inArray(streak.userId, memberIds)),
      db
        .select({
          userId: focusSession.userId,
          totalSec: sql<number>`sum(${focusSession.durationSec})::int`,
        })
        .from(focusSession)
        .where(inArray(focusSession.userId, memberIds))
        .groupBy(focusSession.userId),
      db
        .select({
          userId: focusSession.userId,
          monthlySec: sql<number>`sum(${focusSession.durationSec})::int`,
        })
        .from(focusSession)
        .where(
          and(
            inArray(focusSession.userId, memberIds),
            gte(focusSession.completedAt, startOfMonth)
          )
        )
        .groupBy(focusSession.userId)
    ]);
    
    const streaksMap = new Map(streaks.map((s) => [s.userId, s.currentStreak]));
    const allTimeMap = new Map(allTimeSessions.map((s) => [s.userId, s.totalSec]));
    const monthlyMap = new Map(monthlySessions.map((s) => [s.userId, s.monthlySec]));

    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
    const usersToReset: string[] = [];

    // 7. Assemble member profiles
    const mappedMembers = membersRes.map((m) => {
      let isFocusing = m.isFocusing;
      let focusingStartedAt = m.focusingStartedAt;

      // Filter out and mark offline if focusing started more than 3 hours ago
      if (isFocusing && focusingStartedAt && new Date(focusingStartedAt) < threeHoursAgo) {
        isFocusing = false;
        focusingStartedAt = null;
        usersToReset.push(m.id);
      }

      const currentStreak = streaksMap.get(m.id) || 0;
      const totalSec = allTimeMap.get(m.id) || 0;
      const monthlySec = monthlyMap.get(m.id) || 0;

      // 1 Level per 5 Hours focused
      const level = Math.floor(totalSec / 18000) + 1;
      const monthlyHours = parseFloat((monthlySec / 3600).toFixed(1));

      return {
        id: m.id,
        username: m.username || m.name || "Focus User",
        isFocusing,
        focusingStartedAt,
        level,
        monthlyHours,
        currentStreak,
        isCurrentUser: m.id === userId,
      };
    });

    // Fire background query to clean up database focus statuses for expired sessions
    if (usersToReset.length > 0) {
      db.update(user)
        .set({ isFocusing: false, focusingStartedAt: null })
        .where(inArray(user.id, usersToReset))
        .catch((err) => console.error("Failed to clean up orphaned focus states:", err));
    }

    // Sort by monthly hours descending
    mappedMembers.sort((a, b) => b.monthlyHours - a.monthlyHours);

    // Assign rank
    const membersWithRank = mappedMembers.map((m, idx) => ({
      rank: idx + 1,
      ...m,
    }));

    // Find members currently focusing
    const liveFocusing = membersWithRank.filter((m) => m.isFocusing);

    return NextResponse.json({
      group: {
        id: group.id,
        name: group.name,
        isPrivate: group.isPrivate,
        inviteCode: group.inviteCode,
        createdAt: group.createdAt,
        createdById: group.createdById,
      },
      members: membersWithRank,
      live: liveFocusing,
    });
  } catch (error) {
    console.error("GET /api/groups/[id] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    // 2. Verify current user is creator/admin
    if (group.createdById !== userId) {
      return NextResponse.json(
        { error: "Forbidden: Only the group creator can delete this group" },
        { status: 403 }
      );
    }

    // 3. Delete group (cascade deletes membership in DB schema)
    await db.delete(focusGroup).where(eq(focusGroup.id, groupId));

    return NextResponse.json({ success: true, message: "Group deleted successfully" });
  } catch (error) {
    console.error("DELETE /api/groups/[id] error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
