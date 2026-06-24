import React from "react";

export default function DashboardLoading() {
  return (
    <div className="relative flex-grow py-10 px-4 sm:px-6 lg:px-8 bg-background select-none">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-none w-full space-y-6">
        {/* Row 1 — Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full shrink-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="premium-card px-4 py-6 bg-card border-border animate-pulse h-[110px]" />
          ))}
        </div>

        {/* Row 2 — Focus Profile Cards (Rank, Level, Streak side-by-side horizontally) */}
        <div className="w-full shrink-0">
          <div className="premium-card px-6 py-8 bg-card border-border animate-pulse h-[160px]" />
        </div>

        {/* Row 3 — Heatmap Merged with Calendar */}
        <div className="w-full shrink-0">
          <div className="premium-card px-6 py-8 bg-card border-border animate-pulse h-[280px]" />
        </div>

        {/* Row 4 — Project & Time Summary Cards side-by-side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch min-h-[460px] w-full">
          <div className="premium-card px-6 py-8 bg-card border-border animate-pulse h-full min-h-[460px]" />
          <div className="premium-card px-6 py-8 bg-card border-border animate-pulse h-full min-h-[460px]" />
        </div>
      </div>
    </div>
  );
}
