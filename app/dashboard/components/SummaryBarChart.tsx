"use client";

import { ChevronLeft, ChevronRight, TrendingUp } from "lucide-react";

export type SummaryRange = "Weekly" | "Monthly";
export type SummaryMode  = "Time"   | "Session";

export interface ChartData {
  label:   string;
  value:   number;
  display: string;
}

interface SummaryBarChartProps {
  focusRange:    SummaryRange;
  setFocusRange: (r: SummaryRange) => void;
  summaryMode:   SummaryMode;
  setSummaryMode:(m: SummaryMode) => void;
  graphData:     ChartData[];
  maxValue:      number;
  periodLabel:   string;
  onPrev:        () => void;
  onNext:        () => void;
  loading:       boolean;
}

export default function SummaryBarChart({
  focusRange, setFocusRange, summaryMode, setSummaryMode,
  graphData, maxValue, periodLabel, onPrev, onNext, loading,
}: SummaryBarChartProps) {
  const tabs: SummaryRange[] = ["Weekly", "Monthly"];

  return (
    <div className="relative premium-card p-6 flex flex-col w-full h-full justify-between bg-card border-border/80 select-none hover:border-zinc-700/60 transition-colors duration-300 shadow-lg">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-5 shrink-0 z-10">
        <h2 className="text-sm font-black text-zinc-100 flex items-center gap-2 tracking-wide uppercase">
          <TrendingUp className="w-4.5 h-4.5 text-accent" />
          <span>{summaryMode} Summary</span>
        </h2>
        
        {/* Toggle Mode Button */}
        <button
          onClick={() => setSummaryMode(summaryMode === "Time" ? "Session" : "Time")}
          className="text-[9px] font-black uppercase tracking-wider bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-lg hover:bg-zinc-700/80 transition-all border border-zinc-700 cursor-pointer shadow-sm"
        >
          {summaryMode === "Time" ? "Sessions" : "Duration"}
        </button>
      </div>

      {/* Range Tabs Selector */}
      <div className="flex bg-[#111113]/90 border border-border rounded-xl p-0.5 gap-0.5 mb-4 shrink-0 shadow-sm">
        {tabs.map((tab) => (
          <button 
            key={tab} 
            onClick={() => setFocusRange(tab)}
            className={`flex-1 text-[9px] font-black uppercase tracking-wider py-1.5 px-2 rounded-lg transition-all duration-200 cursor-pointer ${
              focusRange === tab 
                ? "bg-zinc-800 text-zinc-100 border border-zinc-700/50 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Date Navigation Strip */}
      <div className="flex items-center justify-between mb-5 bg-[#111113]/60 px-2.5 py-1.5 rounded-xl border border-border/80 shrink-0">
        <button 
          onClick={onPrev} 
          className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[9px] font-black text-zinc-300 uppercase tracking-widest leading-none">
          {periodLabel}
        </span>
        <button 
          onClick={onNext} 
          className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bar Chart Canvas */}
      <div className="flex-1 min-h-[160px] flex items-end justify-between gap-3 px-1 pt-2 relative select-none z-10">
        {/* Baseline Indicator Line */}
        <div className="absolute bottom-6 left-0 right-0 border-t border-zinc-800/40 pointer-events-none" />
        
        {loading ? (
          <div className="w-full h-full flex items-end gap-2.5 pb-6">
            {[40, 70, 30, 90, 55, 65, 45].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full bg-zinc-800/30 rounded-t-lg animate-pulse" style={{ height: `${h}%` }} />
                <div className="w-6 h-2 bg-zinc-800/20 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : graphData.every(d => d.value === 0) ? (
          [30, 55, 25, 85, 60, 50, 40].map((val, idx) => {
            const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
            const label = focusRange === "Weekly" ? labels[idx] : `W${idx + 1}`;
            if (focusRange === "Monthly" && idx >= 4) return null;
            return (
              <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end opacity-40">
                <div
                  className="w-full rounded-t-lg bg-zinc-800/20 transition-all duration-500"
                  style={{ height: `${val}%` }}
                />
                <span className="text-[9px] font-bold text-zinc-600 mt-2 truncate w-full text-center uppercase tracking-wide">
                  {label}
                </span>
              </div>
            );
          })
        ) : (
          graphData.map((data, i) => {
            const h = maxValue > 0 ? (data.value / maxValue) * 100 : 0;
            const isLastTwo = i >= graphData.length - 2;
            const isFirstTwo = i <= 1;

            let alignmentClasses = "left-1/2 -translate-x-1/2";
            let originX = "";
            if (isLastTwo) {
              alignmentClasses = "right-0 translate-x-0";
              originX = "-right";
            } else if (isFirstTwo) {
              alignmentClasses = "left-0 translate-x-0";
              originX = "-left";
            }

            return (
              <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end cursor-pointer">
                {/* Floating Tooltip */}
                <div className={`absolute bottom-full ${alignmentClasses} mb-2.5 bg-[#17171A]/95 border border-border text-[9.5px] font-bold px-2.5 py-1.5 rounded-xl pointer-events-none opacity-0 scale-95 origin-bottom${originX} group-hover:opacity-100 group-hover:scale-100 transition-all duration-150 ease-out whitespace-nowrap z-50 shadow-2xl`}>
                  <p className="text-zinc-500 text-[8px] mb-0.5 font-bold uppercase tracking-wider">{data.label}</p>
                  <p className="text-accent font-semibold">{data.display}</p>
                </div>
                
                {/* Column Bar */}
                <div
                  className={`w-full rounded-t-lg transition-all duration-300 ease-out transform group-hover:scale-y-[1.03] shadow-sm ${
                    summaryMode === "Time"
                      ? "bg-gradient-to-t from-accent/50 to-accent shadow-[0_0_8px_rgba(16,185,129,0.15)] group-hover:shadow-[0_0_12px_rgba(16,185,129,0.35)]"
                      : "bg-gradient-to-t from-emerald-500/50 to-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.15)] group-hover:shadow-[0_0_12px_rgba(52,211,153,0.35)]"
                  }`}
                  style={{ height: `${Math.max(h, 4)}%` }}
                />
                
                {/* Label */}
                <span className="text-[9px] font-black text-zinc-500 mt-2 truncate w-full text-center group-hover:text-zinc-300 transition-colors uppercase tracking-wider">
                  {data.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
