import React from "react";
import { Settings } from "lucide-react";

export default function ProfileLoading() {
  return (
    <div className="relative flex-grow py-10 px-4 sm:px-6 lg:px-8 bg-background select-none animate-pulse">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="mx-auto max-w-4xl space-y-8 relative z-10">
        <div className="border-b border-border pb-6">
          <h1 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-2.5">
            <Settings className="h-6 w-6 text-zinc-700" />
            <div className="h-7 w-48 bg-zinc-800 rounded" />
          </h1>
          <div className="h-4 w-96 bg-zinc-800/60 rounded mt-2" />
        </div>

        {/* Settings Container (Sidebar + Content Panel) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* Navigation Sidebar */}
          <div className="md:col-span-1 flex flex-row md:flex-col gap-1 border-b md:border-b-0 border-border pb-4 md:pb-0 shrink-0">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-9 w-full bg-zinc-800/40 rounded-lg border border-border/40" />
            ))}
          </div>

          {/* Content Panel */}
          <div className="md:col-span-3 space-y-6">
            <div className="premium-card p-6 sm:p-8 space-y-6 bg-card border-border/80 h-[380px]" />
          </div>
        </div>
      </div>
    </div>
  );
}
