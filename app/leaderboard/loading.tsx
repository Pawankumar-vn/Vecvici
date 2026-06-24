import React from "react";
import { Trophy } from "lucide-react";

export default function LeaderboardLoading() {
  return (
    <div className="relative flex-grow py-8 px-4 select-none bg-background">
      {/* Subtle Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div className="border-b border-border/80 pb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2.5">
              <Trophy className="h-6.5 w-6.5 text-zinc-700 animate-pulse" />
              <div className="h-7 w-56 bg-zinc-800 rounded animate-pulse" />
            </h1>
            <div className="h-4 w-96 bg-zinc-800/60 rounded animate-pulse" />
          </div>
          <div className="h-12 w-32 bg-zinc-800/40 rounded-xl border border-border/60 animate-pulse" />
        </div>

        {/* Reusable Leaderboard component skeleton */}
        <div className="premium-card p-6 bg-card border-border/80 space-y-4">
          {/* Top 3 Podium Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="h-32 bg-zinc-900/60 border border-border/40 rounded-2xl animate-pulse" />
            <div className="h-36 bg-zinc-900/80 border border-border/65 rounded-2xl animate-pulse" />
            <div className="h-32 bg-zinc-900/60 border border-border/40 rounded-2xl animate-pulse" />
          </div>

          {/* List items skeletons */}
          <div className="space-y-2">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-14 bg-zinc-900/40 border border-border/40 rounded-xl animate-pulse flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 bg-zinc-800 rounded" />
                  <div className="h-8 w-8 bg-zinc-800 rounded-full" />
                  <div className="space-y-1">
                    <div className="h-4 w-28 bg-zinc-800 rounded" />
                    <div className="h-3 w-16 bg-zinc-800/50 rounded" />
                  </div>
                </div>
                <div className="h-6 w-16 bg-zinc-800 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
