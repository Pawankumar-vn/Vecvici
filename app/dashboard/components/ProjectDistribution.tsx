"use client";

import { BarChart2, Clock } from "lucide-react";
import Link from "next/link";

export type ProjectRange = "Daily" | "Weekly" | "Monthly" | "Total";

export interface ProjectData {
  name: string;
  time: string;
  percent: number;
  color: string;
}

interface ProjectDistributionProps {
  range: ProjectRange;
  setRange: (r: ProjectRange) => void;
  data: ProjectData[];
  loading: boolean;
}

const GRADIENTS = [
  "from-violet-500 to-indigo-500 shadow-[0_0_8px_rgba(124,58,237,0.3)]",
  "from-emerald-500 to-teal-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]",
  "from-amber-500 to-orange-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]",
  "from-cyan-500 to-blue-500 shadow-[0_0_8px_rgba(6,182,212,0.3)]",
  "from-pink-500 to-rose-500 shadow-[0_0_8px_rgba(236,72,153,0.3)]",
  "from-zinc-500 to-slate-500 shadow-[0_0_8px_rgba(115,115,115,0.3)]",
];

export default function ProjectDistribution({ range, setRange, data, loading }: ProjectDistributionProps) {
  const tabs: ProjectRange[] = ["Daily", "Weekly", "Monthly", "Total"];

  return (
    <div className="relative premium-card p-6 flex flex-col w-full h-full justify-between bg-card border-border/80 select-none hover:border-zinc-700/60 transition-colors duration-300 shadow-lg">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 shrink-0 z-10">
        <h2 className="text-sm font-black text-zinc-100 flex items-center gap-2 tracking-wide uppercase">
          <BarChart2 className="w-4.5 h-4.5 text-accent" />
          <span>PROJECTS</span>
        </h2>
        
        {/* Premium Tab Selector */}
        <div className="flex bg-[#111113]/90 border border-border/80 rounded-xl p-0.5 gap-0.5 shadow-sm">
          {tabs.map((tab) => (
            <button 
              key={tab} 
              onClick={() => setRange(tab)}
              className={`text-[9px] font-black uppercase tracking-wider py-1.5 px-3 rounded-lg transition-all duration-200 cursor-pointer ${
                range === tab 
                  ? "bg-zinc-800 text-zinc-100 border border-zinc-700/50 shadow-sm" 
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Bar List */}
      <div className="flex-1 min-h-0 flex flex-col justify-center gap-4 px-1 z-10">
        {loading ? (
          <div className="flex flex-col gap-4.5 py-1">
            {[90, 75, 60, 45, 80].map((w, idx) => (
              <div key={idx} className="space-y-2 animate-pulse">
                <div className="flex justify-between">
                  <div className="h-3 w-20 bg-zinc-800/40 rounded-md" />
                  <div className="h-3 w-12 bg-zinc-800/40 rounded-md" />
                </div>
                <div className="h-2 w-full bg-zinc-950 rounded-full" />
              </div>
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-6 gap-3.5 text-center">
            <div className="w-12 h-12 bg-accent/10 border border-accent/20 rounded-2xl flex items-center justify-center text-accent">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-black text-zinc-200 uppercase tracking-tight">No data logged</p>
              <p className="text-[10.5px] font-semibold text-zinc-500 max-w-[200px] leading-relaxed">
                Start a session in the workspace timer to track specific labels.
              </p>
            </div>
            <Link 
              href="/timer" 
              className="mt-1 text-[10.5px] font-black text-neutral-950 bg-accent hover:bg-accent/90 border border-emerald-400/20 px-3.5 py-1.5 rounded-xl transition-all shadow-md"
            >
              Start Focusing
            </Link>
          </div>
        ) : (
          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-0.5 custom-scrollbar">
            {data.map((item, idx) => (
              <div key={idx} className="w-full group/bar transition-all">
                <div className="flex justify-between items-baseline mb-1.5">
                  <span className="text-[11.5px] font-bold text-zinc-200 truncate pr-4 group-hover/bar:text-white transition-colors">
                    {item.name}
                  </span>
                  <span className="text-[10px] font-extrabold text-zinc-400 tabular-nums">
                    {item.time} <span className="text-zinc-600 font-bold ml-1">({item.percent}%)</span>
                  </span>
                </div>
                {/* Custom Gradient Progress Track */}
                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden border border-border/30 p-0.5">
                  <div
                    className={`h-full bg-gradient-to-r ${GRADIENTS[idx % GRADIENTS.length]} rounded-full transition-all duration-1000 ease-out`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
