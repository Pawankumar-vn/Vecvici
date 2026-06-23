import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { user, focusSession } from "@/db/schema";
import { and, eq, gte, sql, desc } from "drizzle-orm";
import { Trophy } from "lucide-react";
import Leaderboard from "@/components/Leaderboard";
import InfoButton from "@/components/InfoButton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Leaderboard",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

export default async function LeaderboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const currentMonthName = now.toLocaleString("default", { month: "long", year: "numeric" });

  // Fetch active users in the current month
  const activeUsers = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      monthlySec: sql<number>`coalesce(sum(${focusSession.durationSec}), 0)::int`,
    })
    .from(user)
    .innerJoin(
      focusSession,
      and(
        eq(focusSession.userId, user.id),
        gte(focusSession.completedAt, startOfMonth)
      )
    )
    .groupBy(user.id)
    .orderBy(desc(sql`coalesce(sum(${focusSession.durationSec}), 0)`))
    .limit(50);

  // Ensure current user is in the list (even if they have 0 hours) using session user data to save a DB query
  const isCurrentUserInList = activeUsers.some((u) => u.id === session.user.id);
  if (!isCurrentUserInList) {
    activeUsers.push({
      id: session.user.id,
      name: session.user.name,
      username: session.user.username || session.user.name,
      email: session.user.email,
      monthlySec: 0,
    });
  }

  return (
    <div className="relative flex-grow py-8 px-4 select-none bg-background">
      {/* Subtle Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-10 animate-slide-up">
        {/* Header */}
        <div className="border-b border-border/80 pb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2.5">
              <Trophy className="h-6.5 w-6.5 text-accent" />
              <span>Monthly Leaderboard</span>
              <InfoButton type="leaderboard" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Compete on total focused hours logged in the current ongoing month.
            </p>
          </div>
          <div className="bg-accent/10 border border-accent/20 px-3.5 py-1.5 rounded-xl text-center md:text-right shrink-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-accent/80 block">Ongoing Month</span>
            <span className="text-xs font-black text-foreground">{currentMonthName}</span>
          </div>
        </div>

        {/* Reusable Leaderboard component */}
        <Leaderboard realUsers={activeUsers} currentUserId={session.user.id} />
      </div>
    </div>
  );
}
