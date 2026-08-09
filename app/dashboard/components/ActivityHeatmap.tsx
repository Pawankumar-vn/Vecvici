"use client";

import { useMemo } from "react";
import { Activity, Flame, ChevronLeft, ChevronRight } from "lucide-react";

interface Session {
  id: string;
  durationSec: number;
  completedAt: string;
  labelName: string;
}

interface ActivityHeatmapProps {
  sessions: Session[];
  loading: boolean;
  
  // Calendar & Goal Stats
  currentMonthLabel: string;
  focusDays: number;
  completedGoalDays: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

interface DayData {
  date: Date;
  dateStr: string;
  durationSec: number;
  sessionsCount: number;
}

interface MonthGroup {
  key: string;
  label: string;
  columns: (DayData | null)[][];
}

function fmtSec(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) {
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  return `${m}m`;
}

export default function ActivityHeatmap({
  sessions,
  loading,
  currentMonthLabel,
  focusDays,
  completedGoalDays,
  onPrevMonth,
  onNextMonth,
}: ActivityHeatmapProps) {
  // Generate data grouped by month and calculate year statistics
  const { monthGroups, daysLeft, percentCompleted, currentYear } = useMemo(() => {
    const map: Record<string, { durationSec: number; sessionsCount: number }> = {};
    
    // Map sessions to dates
    sessions.forEach((s) => {
      const date = new Date(s.completedAt);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
        date.getDate()
      ).padStart(2, "0")}`;
      
      if (!map[dateStr]) {
        map[dateStr] = { durationSec: 0, sessionsCount: 0 };
      }
      map[dateStr].durationSec += s.durationSec;
      map[dateStr].sessionsCount += 1;
    });

    const today = new Date();
    const currentYear = today.getFullYear();
    
    // Calculate days left and percent completed for the current year
    const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const totalDaysInYear = isLeap(currentYear) ? 366 : 365;
    const startOfYear = new Date(currentYear, 0, 1);
    const diffMs = today.getTime() - startOfYear.getTime();
    const dayOfYear = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
    const daysLeft = totalDaysInYear - dayOfYear;
    const percentCompleted = Math.round((dayOfYear / totalDaysInYear) * 100);

    // Start date is the 1st of the month 6 months ago (so total 7 months including current month)
    const startDate = new Date(today.getFullYear(), today.getMonth() - 6, 1);
    startDate.setHours(0, 0, 0, 0);

    // End date is the last day of the current month (e.g. June 30th)
    const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    endDate.setHours(23, 59, 59, 999);

    const dates: Date[] = [];
    const temp = new Date(startDate);
    while (temp <= endDate) {
      dates.push(new Date(temp));
      temp.setDate(temp.getDate() + 1);
    }

    const monthsMap: Record<string, Date[]> = {};
    const monthKeys: string[] = [];
    
    dates.forEach((date) => {
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthsMap[key]) {
        monthsMap[key] = [];
        monthKeys.push(key);
      }
      monthsMap[key].push(date);
    });

    const getDOW = (d: Date) => {
      const day = d.getDay();
      return day === 0 ? 6 : day - 1;
    };

    const groups: MonthGroup[] = monthKeys.map((key) => {
      const days = monthsMap[key];
      const firstDay = days[0];
      
      const columns: (DayData | null)[][] = [];
      let currentColumn: (DayData | null)[] = [];
      
      // Pre-fill first column with nulls
      const firstDOW = getDOW(firstDay);
      for (let i = 0; i < firstDOW; i++) {
        currentColumn.push(null);
      }
      
      days.forEach((date) => {
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
          date.getDate()
        ).padStart(2, "0")}`;
        const dayData = map[dateStr] || { durationSec: 0, sessionsCount: 0 };

        currentColumn.push({
          date,
          dateStr,
          durationSec: dayData.durationSec,
          sessionsCount: dayData.sessionsCount,
        });
        
        if (currentColumn.length === 7) {
          columns.push(currentColumn);
          currentColumn = [];
        }
      });
      
      // Post-fill last column with nulls
      if (currentColumn.length > 0) {
        while (currentColumn.length < 7) {
          currentColumn.push(null);
        }
        columns.push(currentColumn);
      }
      
      const [yearStr, monthStr] = key.split("-");
      const monthName = new Date(parseInt(yearStr), parseInt(monthStr) - 1, 1).toLocaleString("default", { month: "short" });
      
      return {
        key,
        label: monthName,
        columns,
      };
    });

    return {
      monthGroups: groups,
      daysLeft,
      percentCompleted,
      currentYear,
    };
  }, [sessions]);

  const hitRate = focusDays > 0 ? Math.round((completedGoalDays / focusDays) * 100) : 0;

  return (
    <div className="relative premium-card w-full h-full flex flex-col p-4 bg-card border-border/80 select-none hover:border-zinc-700/60 transition-colors duration-300 shadow-lg overflow-hidden justify-center">
      {/* Subtle ambient green glow for activity focus */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none rounded-2xl transition-all duration-500"
        style={{
          background: "radial-gradient(circle at 75% 50%, rgba(16, 185, 129, 0.25) 0%, transparent 60%)",
        }}
      />

      {loading ? (
        <div className="flex-grow flex items-center justify-center min-h-[200px] z-10">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="flex flex-col xl:flex-row gap-6 items-stretch w-full flex-grow z-10">
          {/* Left Side Stats & Controls Panel */}
          <div className="flex flex-col gap-4 w-full xl:w-64 shrink-0 bg-[#111113]/40 border border-border/60 p-4 rounded-2xl justify-start shadow-inner">
            {/* Controls */}
            <div className="flex flex-col gap-4">
              {/* Month Navigation Row */}
              <div className="flex flex-col">
                <span className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-1.5">SELECT MONTH</span>
                <div className="flex items-center justify-between bg-zinc-950/80 px-2.5 py-1.5 rounded-xl border border-border/85 shadow-sm">
                  <button 
                    onClick={onPrevMonth} 
                    className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer mr-2"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[9.5px] font-black text-zinc-300 tracking-wider uppercase select-none w-24 text-center">
                    {currentMonthLabel}
                  </span>
                  <button 
                    onClick={onNextMonth} 
                    className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-200 transition-all cursor-pointer ml-2"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Month Stats */}
            <div className="grid grid-cols-3 xl:grid-cols-1 gap-2 mt-2">
              <div className="bg-zinc-950/80 border border-border/60 rounded-xl px-4 py-2 text-center xl:text-left shadow-sm">
                <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Focus Days</p>
                <p className="text-sm font-black text-zinc-100">{focusDays}</p>
              </div>
              <div className="bg-zinc-950/80 border border-border/60 rounded-xl px-4 py-2 text-center xl:text-left shadow-sm">
                <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Goals Hit</p>
                <p className="text-sm font-black text-accent">{completedGoalDays}</p>
              </div>
              <div className="bg-zinc-950/80 border border-border/60 rounded-xl px-4 py-2 text-center xl:text-left shadow-sm">
                <p className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest mb-0.5">Hit Rate</p>
                <p className="text-sm font-black text-emerald-400">{hitRate}%</p>
              </div>
            </div>
          </div>

          {/* Right Side Heatmap Grid */}
          <div className="flex-grow flex flex-col justify-start relative w-full gap-2">
            {/* Top Title & Year Stats Row */}
            <div className="flex justify-between items-center shrink-0 mb-1">
              <h2 className="text-xs font-black text-zinc-100 flex items-center gap-2 tracking-wide uppercase">
                <Activity className="w-3.5 h-3.5 text-accent animate-pulse" />
                <span>FOCUS HEATMAP</span>
              </h2>
              <div className="flex items-center gap-1.5 text-[9px] font-black text-zinc-400 tracking-wide uppercase border border-border/80 bg-[#111113]/80 px-2.5 py-0.5 rounded-lg shadow-inner">
                <span className="text-accent animate-pulse">●</span>
                <span>{daysLeft} DAYS LEFT IN {currentYear}</span>
                <span className="text-zinc-600 font-bold">•</span>
                <span className="text-emerald-500 font-extrabold">{percentCompleted}% OF THIS YEAR COMPLETED</span>
              </div>
            </div>

            {/* Scrollless stretch layout with vertical padding to prevent cell ring clipping */}
            <div className="w-full flex justify-between overflow-hidden mt-3 py-1 px-1">
              <div className="flex items-end w-full justify-between">
                {/* Days labels - aligned with cells grid */}
                <div className="flex flex-col">
                  <div 
                    className="grid gap-[4px] text-[9.5px] text-zinc-500 font-black select-none w-8 shrink-0 uppercase tracking-wide"
                    style={{ gridTemplateRows: "repeat(7, 20px)", height: "164px" }}
                  >
                    <span className="flex items-center font-extrabold text-[10px] h-[20px]">MON</span>
                    <span className="flex items-center text-[10px] h-[20px]">TUE</span>
                    <span className="flex items-center text-[10px] h-[20px]">WED</span>
                    <span className="flex items-center text-[10px] h-[20px]">THU</span>
                    <span className="flex items-center font-extrabold text-[10px] h-[20px]">FRI</span>
                    <span className="flex items-center text-[10px] h-[20px]">SAT</span>
                    <span className="flex items-center font-extrabold text-[10px] h-[20px]">SUN</span>
                  </div>
                </div>

                {/* Heatmap Grid grouped by month, stretched evenly */}
                <div className="flex-grow flex items-end justify-between shrink-0 ml-6">
                  {monthGroups.map((month, mIdx) => (
                    <div key={month.key} className="flex flex-col shrink-0">
                      {/* Month Label */}
                      <span className="text-[9.5px] text-zinc-400 font-extrabold mb-2 h-3.5 select-none uppercase tracking-wider block text-left">
                        {month.label}
                      </span>
                      
                      {/* Grid columns for this month */}
                      <div className="flex gap-[4px] h-[164px]">
                        {month.columns.map((column, colIdx) => (
                          <div 
                            key={colIdx} 
                            className="grid gap-[4px]"
                            style={{ width: "20px", gridTemplateRows: "repeat(7, 20px)", height: "164px" }}
                          >
                            {column.map((day, dIndex) => {
                              if (!day) {
                                return (
                                  <div key={dIndex} className="w-[20px] h-[20px] bg-transparent" />
                                );
                              }
                              const mins = Math.floor(day.durationSec / 60);
                              const hasActivity = day.durationSec > 0;
                              const isToday = new Date().toDateString() === day.date.toDateString();
                              const isFuture = day.date > new Date();
                              
                              // Premium Emerald shading levels
                              let colorClass = "bg-[#111113] border border-border/40 hover:border-zinc-700/60";
                              if (isFuture) {
                                colorClass = "bg-[#0d0d0f]/60 border border-border/20 opacity-40 cursor-not-allowed";
                              } else if (day.durationSec > 0) {
                                if (mins <= 30) {
                                  colorClass = "bg-emerald-500/10 border border-emerald-500/10 hover:bg-emerald-500/25";
                                } else if (mins <= 120) {
                                  colorClass = "bg-emerald-500/30 border border-emerald-500/20 hover:bg-emerald-500/45";
                                } else if (mins <= 240) {
                                  colorClass = "bg-emerald-500/60 border border-emerald-500/40 hover:bg-emerald-500/70";
                                } else {
                                  colorClass = "bg-accent border border-emerald-400/20 hover:bg-accent/90 hover:shadow-[0_0_10px_rgba(16,185,129,0.45)]";
                                }
                              }

                              const todayRing = isToday ? "ring-1 ring-amber-500/80 ring-offset-[1.5px] ring-offset-[#1C1C1F] z-10" : "";

                              // Formatted date string for tooltip
                              const tooltipDate = day.date.toLocaleDateString("default", {
                                month: "short",
                                day: "numeric",
                                year: "numeric"
                              });

                              // Adjust tooltip positioning on edges
                              const isLastMonth = mIdx === monthGroups.length - 1;
                              const isFirstMonth = mIdx === 0;
                              const isLastTwoCols = isLastMonth && colIdx >= month.columns.length - 2;
                              const isFirstTwoCols = isFirstMonth && colIdx <= 1;

                              let alignmentClasses = "left-1/2 -translate-x-1/2";
                              let originX = "";
                              if (isLastTwoCols) {
                                alignmentClasses = "right-0 translate-x-0";
                                originX = "-right";
                              } else if (isFirstTwoCols) {
                                alignmentClasses = "left-0 translate-x-0";
                                originX = "-left";
                              }

                              const tooltipPositionClass = dIndex < 3 
                                ? `top-full mt-2.5 origin-top${originX} group-hover/cell:opacity-100 group-hover/cell:scale-100` 
                                : `bottom-full mb-2.5 origin-bottom${originX} group-hover/cell:opacity-100 group-hover/cell:scale-100`;

                              return (
                                <div key={dIndex} className="relative group/cell cursor-crosshair w-[20px] h-[20px]">
                                  <div 
                                    className={`w-full h-full rounded-[4px] transition-all duration-150 transform hover:scale-120 hover:z-20 ${colorClass} ${todayRing}`} 
                                  />
                                  
                                  {/* Dynamic Tooltip - Adjusted for edge clipping */}
                                  <div 
                                    className={`absolute ${alignmentClasses} bg-[#17171A]/95 border border-border text-[9.5px] font-bold px-2.5 py-1.5 rounded-xl pointer-events-none opacity-0 scale-95 transition-all duration-150 ease-out whitespace-nowrap z-50 shadow-2xl ${tooltipPositionClass}`}
                                  >
                                    <p className="text-zinc-500 text-[8px] mb-0.5 font-bold uppercase tracking-wider">
                                      {tooltipDate}
                                      {isToday && " (Today)"}
                                      {isFuture && " (Upcoming)"}
                                    </p>
                                    <p className={hasActivity ? "text-accent flex items-center gap-1" : "text-zinc-400 font-semibold"}>
                                      {hasActivity && <Flame className="w-3 h-3 text-orange-500 fill-orange-500/10" />}
                                      {isFuture ? "No focus recorded yet" : (hasActivity ? `${fmtSec(day.durationSec)} focus` : "No focus recorded")}
                                      {hasActivity && ` • ${day.sessionsCount} session${day.sessionsCount !== 1 ? "s" : ""}`}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Intensity Legend - Aligned below calendar on the right */}
            <div className="flex justify-end items-center text-[9px] text-zinc-500 font-bold uppercase tracking-wide gap-1.5 shrink-0 mt-4">
              <span>Less</span>
              <div className="w-[12px] h-[12px] rounded-[3px] bg-[#111113] border border-border/40" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-emerald-500/10 border border-emerald-500/10" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-emerald-500/30 border border-emerald-500/20" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-emerald-500/60 border border-emerald-500/40" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-accent border border-emerald-400/20" />
              <span>More</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
