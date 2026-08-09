"use client";

import { Target, ChevronLeft, ChevronRight, Flame } from "lucide-react";

export interface CalendarDay {
  dayNum:        string | number;
  timeStr?:      string;
  minutesLogged: number;
  sessions:      number;
  dateStr:       string;
}

interface MonthCalendarProps {
  currentMonthLabel: string;
  focusDays:         number;
  completedGoalDays: number;
  goalHours:         number;
  setGoalHours:      (h: number) => void;
  calendarData:      CalendarDay[];
  onPrevMonth:       () => void;
  onNextMonth:       () => void;
  loading:           boolean;
}

export default function MonthCalendar({
  currentMonthLabel, focusDays, completedGoalDays,
  goalHours, setGoalHours, calendarData,
  onPrevMonth, onNextMonth, loading,
}: MonthCalendarProps) {
  const goalMinutes    = goalHours * 60;
  const completionRate = focusDays > 0 ? Math.round((completedGoalDays / focusDays) * 100) : 0;

  return (
    <div className="relative premium-card p-6 flex flex-col w-full h-full justify-between bg-card border-border/80 select-none hover:border-zinc-700/60 transition-colors duration-300 shadow-lg">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-5 shrink-0 z-10">
        <h2 className="text-sm font-black text-zinc-100 flex items-center gap-2 tracking-wide uppercase">
          <Target className="w-4.5 h-4.5 text-accent animate-pulse" />
          <span>GOALS & CALENDAR</span>
        </h2>
        
        {/* Premium Goal Adjustment Pill */}
        <div className="flex items-center bg-[#111113]/90 border border-border/85 rounded-xl p-1 gap-1.5 shadow-sm text-xs font-semibold">
          <button 
            onClick={() => setGoalHours(Math.max(1, goalHours - 1))}
            className="w-5 h-5 flex items-center justify-center rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <span className="leading-none text-[10px] font-black">−</span>
          </button>
          <span className="text-[9px] font-black text-zinc-300 w-16 text-center tabular-nums uppercase tracking-wider">
            {goalHours}h / Day
          </span>
          <button 
            onClick={() => setGoalHours(Math.min(12, goalHours + 1))}
            className="w-5 h-5 flex items-center justify-center rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
          >
            <span className="leading-none text-[10px] font-black">+</span>
          </button>
        </div>
      </div>

      {/* Stats Summary Strip */}
      <div className="flex items-center gap-2.5 mb-4 shrink-0 z-10">
        <div className="flex-1 bg-[#111113]/90 border border-border/80 rounded-2xl px-3 py-2 text-center shadow-sm">
          <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Focus Days</p>
          <p className="text-base font-black text-zinc-100">{focusDays}</p>
        </div>
        <div className="flex-1 bg-[#111113]/90 border border-border/80 rounded-2xl px-3 py-2 text-center shadow-sm">
          <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Goals Hit</p>
          <p className="text-base font-black text-accent">{completedGoalDays}</p>
        </div>
        <div className="flex-1 bg-[#111113]/90 border border-border/80 rounded-2xl px-3 py-2 text-center shadow-sm">
          <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Hit Rate</p>
          <p className="text-base font-black text-emerald-400">{completionRate}%</p>
        </div>
      </div>

      {/* Month Navigation Row */}
      <div className="flex items-center justify-between mb-4 bg-[#111113]/60 px-2.5 py-1.5 rounded-xl border border-border/85 shrink-0 z-10">
        <button 
          onClick={onPrevMonth} 
          className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[9px] font-black text-zinc-300 tracking-wider uppercase select-none">
          {currentMonthLabel}
        </span>
        <button 
          onClick={onNextMonth} 
          className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day Headers Grid */}
      <div className="grid grid-cols-7 text-center text-[9px] font-black text-zinc-500 mb-2 select-none shrink-0 px-0.5 uppercase tracking-wider">
        {["Su","Mo","Tu","We","Th","Fr","Sa"].map(d => <div key={d}>{d}</div>)}
      </div>

      {/* Calendar Grid Container */}
      <div className="flex-grow min-h-0 grid grid-cols-7 gap-1 select-none px-0.5 z-10">
        {loading ? (
          Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="w-full aspect-square rounded-xl bg-zinc-800/20 animate-pulse" />
          ))
        ) : (
          calendarData.map((item, i) => {
            if (!item.dayNum) {
              return (
                <div
                  key={i}
                  className="w-full aspect-square rounded-xl bg-[#141417]/20 border border-border/20"
                />
              );
            }
            const pct         = goalMinutes > 0 ? Math.min((item.minutesLogged / goalMinutes) * 100, 100) : 0;
            const isCompleted = pct >= 100;
            const hasActivity = item.minutesLogged > 0;

            let bgClass = "bg-[#111113]/90 border border-border/40 text-zinc-500 hover:border-zinc-700/60";
            if (isCompleted) {
              bgClass = "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[inset_0_0_6px_rgba(16,185,129,0.1)] hover:border-emerald-500/40";
            } else if (hasActivity) {
              bgClass = "bg-accent/10 border border-accent/20 text-accent font-black shadow-[inset_0_0_6px_rgba(16,185,129,0.05)] hover:border-accent/40";
            }

            const colIndex = i % 7;
            const isLastTwoCols = colIndex >= 5;
            const isFirstTwoCols = colIndex <= 1;

            let alignmentClasses = "left-1/2 -translate-x-1/2";
            let originX = "";
            if (isLastTwoCols) {
              alignmentClasses = "right-0 translate-x-0";
              originX = "-right";
            } else if (isFirstTwoCols) {
              alignmentClasses = "left-0 translate-x-0";
              originX = "-left";
            }

            return (
              <div key={i} className="relative group/cell cursor-crosshair aspect-square">
                <div className={`w-full h-full rounded-xl flex flex-col items-center justify-center transition-all duration-300 relative ${bgClass}`}>
                  <span className="text-[10px] font-black">{item.dayNum}</span>
                  {/* Glowing completed goal dot at the bottom center of the cell */}
                  {isCompleted && (
                    <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.8)] animate-pulse" />
                  )}
                </div>
                
                {/* Floating Tooltip */}
                <div className={`absolute bottom-full ${alignmentClasses} mb-2.5 bg-[#17171A]/95 border border-border text-[9.5px] font-bold px-2.5 py-1.5 rounded-xl pointer-events-none opacity-0 scale-95 origin-bottom${originX} group-hover/cell:opacity-100 group-hover/cell:scale-100 transition-all duration-150 ease-out whitespace-nowrap z-50 shadow-2xl`}>
                  <p className="text-zinc-500 text-[8px] mb-0.5 font-bold uppercase tracking-wider">{item.dateStr}</p>
                  <p className={hasActivity ? (isCompleted ? "text-emerald-400" : "text-accent") : "text-zinc-400 font-semibold"}>
                    {hasActivity && <Flame className="w-3 h-3 text-orange-500 inline-block mr-0.5" />}
                    {item.timeStr || "0m logged"} • {item.sessions} session{item.sessions !== 1 ? "s" : ""}
                  </p>
                  {goalMinutes > 0 && hasActivity && (
                    <div className="mt-1.5 w-20 h-1 bg-zinc-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isCompleted ? "bg-emerald-500" : "bg-accent"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Legend Block */}
      <div className="flex items-center gap-3.5 mt-5 shrink-0 select-none z-10 pt-4 border-t border-border/40">
        {[
          { color: "bg-[#111113]/90 border border-border/40",  label: "Empty"  },
          { color: "bg-accent/20 border border-accent/20",     label: "Activity"  },
          { color: "bg-emerald-500/20 border border-emerald-500/20",  label: "Goal Met" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full border ${color}`} />
            <span className="text-[9px] text-zinc-500 font-black uppercase tracking-wide">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
