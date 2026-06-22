"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- CONSTANTS ---
const CELL_SIZE = 14; // Perfectly scaled to fit mobile and desktop viewports
const GAP = 3;

const generateFocusData = (randomize = true) => {
  const weeks = 13;
  const days = 7;
  const data = [];
  for (let w = 0; w < weeks; w++) {
    for (let d = 0; d < days; d++) {
      // 25% chance of missing a day
      const intensity =
        randomize && Math.random() > 0.25 ? Math.random() * 0.8 + 0.2 : 0;
      data.push({ week: w, day: d, intensity });
    }
  }
  return data;
};

const getCellStyling = (intensity: number) => {
  if (intensity === 0) return { backgroundColor: "rgba(255, 255, 255, 0.03)" };
  if (intensity < 0.4) return { backgroundColor: "rgba(16, 185, 129, 0.2)" };
  if (intensity < 0.7) return { backgroundColor: "rgba(16, 185, 129, 0.5)" };
  return { backgroundColor: "rgba(16, 185, 129, 0.9)" };
};

// --- HEATMAP GRID COMPONENT ---
const HeatmapGrid = React.memo(({ data }: { data: any[] }) => (
  <div
    className="grid grid-flow-col grid-rows-7 w-fit mx-auto"
    style={{ gap: `${GAP}px` }}>
    {data.map((cell, idx) => (
      <div
        key={idx}
        className="rounded-[2px] border border-white/5 transition-all duration-300 hover:scale-125 hover:border-emerald-400"
        style={{
          width: `${CELL_SIZE}px`,
          height: `${CELL_SIZE}px`,
          ...getCellStyling(cell.intensity),
        }}
      />
    ))}
  </div>
));
HeatmapGrid.displayName = "HeatmapGrid";

export default function CombinedPomodoroHero() {
  const [heatmapData, setHeatmapData] = useState(() => generateFocusData(false));

  useEffect(() => {
    setHeatmapData(generateFocusData(true));
  }, []);

  return (
    <div className="w-full">
      {/* Dynamic Glassmorphic Bento Frame */}
      <div className="relative w-full rounded-2xl border border-white/10 bg-[#161619]/40 p-6 md:p-8 backdrop-blur-md shadow-2xl overflow-hidden">
        {/* Subtle Brand Background Glows */}
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-48 h-48 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 relative z-10">
          
          {/* Bento Card 1: Heatmap (Full width on grid) */}
          <div className="col-span-1 sm:col-span-2 rounded-xl bg-white/[0.02] border border-white/5 p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/20 hover:bg-white/[0.04] transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Focus Heatmap
              </span>
              <span className="text-[11px] font-medium text-emerald-400">
                13-Week Activity
              </span>
            </div>
            
            <div className="w-full overflow-x-auto py-2 scrollbar-none flex justify-center items-center">
              <HeatmapGrid data={heatmapData} />
            </div>

            <div className="flex items-center justify-between text-[10px] text-zinc-500 px-1 border-t border-white/5 pt-3">
              <span>Less</span>
              <div className="flex gap-1.5 items-center">
                <div className="w-2.5 h-2.5 rounded-[1px] bg-white/[0.03] border border-white/5" />
                <div className="w-2.5 h-2.5 rounded-[1px] bg-emerald-500/20 border border-white/5" />
                <div className="w-2.5 h-2.5 rounded-[1px] bg-emerald-500/50 border border-white/5" />
                <div className="w-2.5 h-2.5 rounded-[1px] bg-emerald-500/90 border border-white/5" />
              </div>
              <span>More</span>
            </div>
          </div>

          {/* Bento Card 2: Analytics Chart */}
          <div className="col-span-1 rounded-xl bg-white/[0.02] border border-white/5 p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/20 hover:bg-white/[0.04] transition-all duration-300">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Weekly Progress
              </span>
              <span className="text-[11px] font-bold text-zinc-200">
                Avg: 4.8h
              </span>
            </div>

            <div className="relative w-full h-32 flex items-center justify-center">
              <svg viewBox="0 0 240 100" className="w-full h-full">
                {/* Horizontal grid lines */}
                <line x1="0" y1="20" x2="240" y2="20" stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                <line x1="0" y1="50" x2="240" y2="50" stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />
                <line x1="0" y1="80" x2="240" y2="80" stroke="rgba(255,255,255,0.03)" strokeDasharray="3 3" />

                {/* X Axis Labels */}
                <text x="20" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">M</text>
                <text x="55" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">T</text>
                <text x="90" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">W</text>
                <text x="125" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">T</text>
                <text x="160" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">F</text>
                <text x="195" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">S</text>
                <text x="230" y="95" fill="rgba(255,255,255,0.2)" fontSize="7" textAnchor="middle">S</text>

                {/* Gradient representation under line */}
                <path
                  d="M 20 80 L 55 60 L 90 70 L 125 40 L 160 50 L 195 20 L 230 30 L 230 80 L 20 80 Z"
                  fill="url(#grad)"
                  opacity="0.1"
                />

                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Line Path */}
                <path
                  d="M 20 80 L 55 60 L 90 70 L 125 40 L 160 50 L 195 20 L 230 30"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points */}
                <circle cx="20" cy="80" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="55" cy="60" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="90" cy="70" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="125" cy="40" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="160" cy="50" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />
                
                {/* Peak Point highlight */}
                <circle cx="195" cy="20" r="4.5" fill="#10b981" className="animate-pulse" opacity="0.5" />
                <circle cx="195" cy="20" r="2.5" fill="#34d399" />
                <circle cx="230" cy="30" r="2.5" fill="#09090b" stroke="#10b981" strokeWidth="1.5" />

                {/* Peak tooltip */}
                <text x="195" y="11" fill="#34d399" fontSize="8" fontWeight="bold" textAnchor="middle">Peak: 7.5h</text>
              </svg>
            </div>
          </div>

          {/* Bento Card 3: Consistency & Stats */}
          <div className="col-span-1 rounded-xl bg-white/[0.02] border border-white/5 p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/20 hover:bg-white/[0.04] transition-all duration-300">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Consistency Indicators
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 py-1">
              <div className="flex flex-col">
                <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                  Productivity
                </span>
                <span className="text-3xl font-extrabold text-emerald-400 tracking-tight mt-1">
                  92%
                </span>
              </div>
              <div className="flex flex-col border-l border-white/5 pl-4">
                <span className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wide">
                  Active Streak
                </span>
                <span className="text-3xl font-extrabold text-white tracking-tight mt-1">
                  14d
                </span>
              </div>
            </div>

            <div className="text-[10px] text-zinc-500 border-t border-white/5 pt-3 flex items-center justify-between">
              <span>Goal: 90%+ focus</span>
              <span className="text-emerald-400 font-semibold">On Track</span>
            </div>
          </div>

          {/* Bento Card 4: Tagline Text Animation (Spans full width bottom) */}
          <div className="col-span-1 sm:col-span-2 rounded-xl bg-gradient-to-r from-emerald-500/[0.03] to-teal-500/[0.03] border border-white/5 p-6 flex flex-col items-center justify-center min-h-[90px] hover:border-emerald-500/20 transition-all duration-300">
            <AnimatedText />
          </div>

        </div>
      </div>
    </div>
  );
}

// --- CYCLING TAGLINE COMPONENT ---
const AnimatedText = React.memo(function AnimatedText({
  cycleDuration = 5000,
}: {
  cycleDuration?: number;
} = {}) {
  const [mode, setMode] = useState<"time" | "focus">("time");

  useEffect(() => {
    const interval = setInterval(() => {
      setMode((prev) => (prev === "time" ? "focus" : "time"));
    }, cycleDuration / 2);

    return () => clearInterval(interval);
  }, [cycleDuration]);

  const isFocusMode = mode === "focus";

  return (
    <div className="relative select-none flex flex-col items-center justify-center font-sans h-10 w-full overflow-hidden">
      <AnimatePresence mode="wait">
        {!isFocusMode ? (
          <motion.div
            key="text-time"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}>
            <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              You don't need
            </span>
            <span className="text-sm font-extrabold tracking-widest uppercase text-white">
              More Time
            </span>
          </motion.div>
        ) : (
          <motion.div
            key="text-focus"
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}>
            <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              You need
            </span>
            <span className="text-sm font-black tracking-widest uppercase text-emerald-400">
              More Focus
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
