import { auth } from "@/lib/auth";
import { db } from "@/db";
import { focusGroup, focusGroupMember, focusSession, user } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  try {
    // 1. Subquery to get member counts, live focusing status, and current user membership
    const groupMembersInfo = db
      .select({
        groupId: focusGroupMember.groupId,
        membersCount: sql<number>`count(${focusGroupMember.userId})::int`.as("members_count"),
        isLive: sql<boolean>`bool_or(${user.isFocusing})`.as("is_live"),
        isMember: sql<boolean>`bool_or(${focusGroupMember.userId} = ${userId})`.as("is_member")
      })
      .from(focusGroupMember)
      .leftJoin(user, eq(user.id, focusGroupMember.userId))
      .groupBy(focusGroupMember.groupId)
      .as("gm");

    // 2. Subquery to count focus sessions per user
    const userSessionCounts = db
      .select({
        userId: focusSession.userId,
        sessionCount: sql<number>`count(*)::int`.as("session_count")
      })
      .from(focusSession)
      .groupBy(focusSession.userId)
      .as("usc");

    // 3. Subquery to aggregate session counts per group
    const groupSessionCounts = db
      .select({
        groupId: focusGroupMember.groupId,
        sessionsCount: sql<number>`sum(coalesce(${userSessionCounts.sessionCount}, 0))::int`.as("sessions_count")
      })
      .from(focusGroupMember)
      .leftJoin(userSessionCounts, eq(userSessionCounts.userId, focusGroupMember.userId))
      .groupBy(focusGroupMember.groupId)
      .as("gsc");

    // 4. Enrich groups using SQL joins
    const enrichedGroups = await db
      .select({
        id: focusGroup.id,
        name: focusGroup.name,
        isPrivate: focusGroup.isPrivate,
        inviteCode: focusGroup.inviteCode,
        createdById: focusGroup.createdById,
        createdAt: focusGroup.createdAt,
        membersCount: sql<number>`coalesce(${groupMembersInfo.membersCount}, 0)::int`,
        sessionsCount: sql<number>`coalesce(${groupSessionCounts.sessionsCount}, 0)::int`,
        isLive: sql<boolean>`coalesce(${groupMembersInfo.isLive}, false)`,
        isMember: sql<boolean>`coalesce(${groupMembersInfo.isMember}, false)`,
      })
      .from(focusGroup)
      .leftJoin(groupMembersInfo, eq(groupMembersInfo.groupId, focusGroup.id))
      .leftJoin(groupSessionCounts, eq(groupSessionCounts.groupId, focusGroup.id));

    const joinedGroups = enrichedGroups.filter((g) => g.isMember);
    const joinablePublicGroups = enrichedGroups.filter((g) => !g.isMember && !g.isPrivate);

    // Calculate created groups vs joined external groups count for the user
    const createdCount = joinedGroups.filter((g) => g.createdById === userId).length;
    const joinedCount = joinedGroups.filter((g) => g.createdById !== userId).length;

    return NextResponse.json({
      joined: joinedGroups,
      publicGroups: joinablePublicGroups,
      createdCount,
      joinedCount,
      maxCreated: 2,
      maxJoined: 3,
    });
  } catch (error) {
    console.error("GET /api/groups error:", error);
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
    // Enforce limit: Maximum 2 created groups per user
    const userCreatedGroups = await db
      .select({ id: focusGroup.id })
      .from(focusGroup)
      .where(eq(focusGroup.createdById, userId));

    if (userCreatedGroups.length >= 2) {
      return NextResponse.json(
        { error: "Maximum limit reached. You can only create up to 2 groups." },
        { status: 400 }
      );
    }

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }
    const { name, isPrivate } = body;
    const cleanName = name ? String(name).trim() : "";

    if (!cleanName) {
      return NextResponse.json({ error: "Group name is required." }, { status: 400 });
    }
    if (cleanName.length > 40) {
      return NextResponse.json({ error: "Group name must not exceed 40 characters." }, { status: 400 });
    }

    const groupId = crypto.randomUUID();
    let inviteCode = "";
    let codeIsUnique = false;
    let retries = 0;

    while (!codeIsUnique && retries < 5) {
      inviteCode = generateInviteCode();
      const existing = await db
        .select()
        .from(focusGroup)
        .where(eq(focusGroup.inviteCode, inviteCode))
        .limit(1);

      if (existing.length === 0) {
        codeIsUnique = true;
      }
      retries++;
    }

    if (!codeIsUnique) {
      return NextResponse.json({ error: "Failed to generate unique invite code. Please try again." }, { status: 500 });
    }

    const newGroup = {
      id: groupId,
      name: cleanName,
      isPrivate: !!isPrivate,
      inviteCode,
      createdById: userId,
      createdAt: new Date(),
    };

    await db.insert(focusGroup).values(newGroup);

    // Automatically join the newly created group
    await db.insert(focusGroupMember).values({
      id: crypto.randomUUID(),
      groupId,
      userId,
      joinedAt: new Date(),
    });

    return NextResponse.json(newGroup);
  } catch (error) {
    console.error("POST /api/groups error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
