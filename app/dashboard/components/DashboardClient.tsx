"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { TrendingUp } from "lucide-react";
import MiniStatRow, { StatData } from "./MiniStatRow";
import ProjectDistribution, {
  ProjectRange,
  ProjectData,
} from "./ProjectDistribution";
import SummaryBarChart, {
  SummaryRange,
  SummaryMode,
  ChartData,
} from "./SummaryBarChart";
import MonthCalendar, { CalendarDay } from "./MonthCalendar";
import ActivityHeatmap from "./ActivityHeatmap";
import FocusProfile from "./FocusProfile";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtSec(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function getDaysInMonth(y: number, m: number) {
  return new Date(y, m + 1, 0).getDate();
}

function getFirstDOW(y: number, m: number) {
  return new Date(y, m, 1).getDay();
}

function formatMonthLabel(y: number, m: number) {
  return new Date(y, m, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });
}

function getWeekLabel(offset: number) {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - now.getDay() + offset * 7);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("default", { month: "short", day: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
}

function getMonthPeriodLabel(offset: number) {
  const d = new Date();
  d.setMonth(d.getMonth() + offset);
  return d.toLocaleString("default", { month: "long", year: "numeric" });
}

interface DashboardClientProps {
  user: {
    name: string;
    email: string;
    id: string;
  };
}

export default function DashboardClient({ user }: DashboardClientProps) {
  // UI state
  const [projectRange, setProjectRange] = useState<ProjectRange>("Weekly");
  const [summaryRange, setSummaryRange] = useState<SummaryRange>("Weekly");
  const [summaryMode, setSummaryMode] = useState<SummaryMode>("Time");
  const [periodOffset, setPeriodOffset] = useState(0);
  const [goalHours, setGoalHoursState] = useState(4);

  // Calendar navigation
  const today = new Date();
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // Data state
  const [stats, setStats] = useState<{
    today: StatData;
    thisWeek: StatData;
    thisMonth: StatData;
    total: StatData;
    avg: StatData;
    streak: { current: number; longest: number };
    monthlyHours?: number;
    isGrandmaster?: boolean;
    leaderboardRank?: number;
  } | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [sessionLoading, setSessionLoading] = useState(true);

  // Fetch analytics stats
  useEffect(() => {
    setStatsLoading(true);
    fetch("/api/analytics")
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        if (data && !data.error) {
          setStats(data);
        } else {
          setStats(null);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch analytics stats:", err);
        setStats(null);
      })
      .finally(() => setStatsLoading(false));
  }, []);

  // Fetch sessions (for calendar + charts)
  useEffect(() => {
    setSessionLoading(true);
    fetch("/api/sessions")
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setSessions(data);
        } else {
          setSessions([]);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch sessions for dashboard:", err);
        setSessions([]);
      })
      .finally(() => setSessionLoading(false));
  }, []);

  // Fetch goal from DB
  useEffect(() => {
    fetch("/api/goal")
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        if (data?.hoursPerDay) setGoalHoursState(data.hoursPerDay);
      })
      .catch(console.error);
  }, []);

  // Save goal to DB when changed
  const setGoalHours = useCallback(async (h: number) => {
    setGoalHoursState(h);
    try {
      await fetch("/api/goal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hoursPerDay: h }),
      });
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Calendar data
  const calendarData = useMemo<CalendarDay[]>(() => {
    const firstDay = getFirstDOW(calYear, calMonth);
    const daysInMonth = getDaysInMonth(calYear, calMonth);
    const cells: CalendarDay[] = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ dayNum: "", minutesLogged: 0, sessions: 0, dateStr: "" });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(calYear, calMonth, d);
      const dateStr = date.toLocaleDateString("default", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

      // Aggregate sessions for this day
      const daySessions = sessions.filter((s) => {
        const sd = new Date(s.completedAt);
        return (
          sd.getFullYear() === calYear &&
          sd.getMonth() === calMonth &&
          sd.getDate() === d
        );
      });
      const totalSec = daySessions.reduce((acc, s) => acc + s.durationSec, 0);
      const totalMins = Math.floor(totalSec / 60);

      cells.push({
        dayNum: d,
        timeStr: totalSec > 0 ? fmtSec(totalSec) : "",
        minutesLogged: totalMins,
        sessions: daySessions.length,
        dateStr,
      });
    }

    while (cells.length % 7 !== 0) {
      cells.push({ dayNum: "", minutesLogged: 0, sessions: 0, dateStr: "" });
    }
    return cells;
  }, [calYear, calMonth, sessions]);

  // Calendar stats
  const focusDays = calendarData.filter(
    (d) => d.dayNum !== "" && d.minutesLogged > 0
  ).length;
  const completedGoalDays = calendarData.filter(
    (d) => d.dayNum !== "" && d.minutesLogged >= goalHours * 60
  ).length;

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else setCalMonth((m) => m - 1);
  };
  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else setCalMonth((m) => m + 1);
  };

  // Period label for summary chart
  const periodLabel = useMemo(() => {
    return summaryRange === "Weekly"
      ? getWeekLabel(periodOffset)
      : getMonthPeriodLabel(periodOffset);
  }, [summaryRange, periodOffset]);

  const handleSetSummaryRange = (r: SummaryRange) => {
    setSummaryRange(r);
    setPeriodOffset(0);
  };

  // Summary chart data
  const { summaryChartData, maxValue } = useMemo(() => {
    const now = new Date();

    if (summaryRange === "Weekly") {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay() + periodOffset * 7);
      weekStart.setHours(0, 0, 0, 0);

      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
        (label, i) => {
          const day = new Date(weekStart);
          day.setDate(weekStart.getDate() + i);
          const daySessions = sessions.filter((s) => {
            const sd = new Date(s.completedAt);
            return sd.toDateString() === day.toDateString();
          });
          const totalSec = daySessions.reduce(
            (acc, s) => acc + s.durationSec,
            0
          );
          return summaryMode === "Time"
            ? { label, value: totalSec, display: fmtSec(totalSec) }
            : {
                label,
                value: daySessions.length,
                display: `${daySessions.length} sessions`,
              };
        }
      );
      const max = Math.max(...days.map((d) => d.value), 1);
      return { summaryChartData: days, maxValue: max };
    } else {
      // Monthly — show 4 weeks
      const monthStart = new Date(
        now.getFullYear(),
        now.getMonth() + periodOffset,
        1
      );
      const weeks = [1, 2, 3, 4].map((w) => {
        const wStart = new Date(monthStart);
        wStart.setDate((w - 1) * 7 + 1);
        const wEnd = new Date(monthStart);
        wEnd.setDate(w * 7);
        const wSessions = sessions.filter((s) => {
          const sd = new Date(s.completedAt);
          return (
            sd >= wStart &&
            sd <= wEnd &&
            sd.getMonth() === monthStart.getMonth()
          );
        });
        const totalSec = wSessions.reduce((acc, s) => acc + s.durationSec, 0);
        return summaryMode === "Time"
          ? { label: `W${w}`, value: totalSec, display: fmtSec(totalSec) }
          : {
              label: `W${w}`,
              value: wSessions.length,
              display: `${wSessions.length} sessions`,
            };
      });
      const max = Math.max(...weeks.map((w) => w.value), 1);
      return { summaryChartData: weeks, maxValue: max };
    }
  }, [sessions, summaryRange, summaryMode, periodOffset]);

  // Project distribution data
  const projectData = useMemo<ProjectData[]>(() => {
    const now = new Date();
    let filtered = sessions;

    if (projectRange === "Daily") {
      const start = new Date(now);
      start.setHours(0, 0, 0, 0);
      filtered = sessions.filter((s) => new Date(s.completedAt) >= start);
    } else if (projectRange === "Weekly") {
      const start = new Date(now);
      start.setDate(now.getDate() - now.getDay());
      start.setHours(0, 0, 0, 0);
      filtered = sessions.filter((s) => new Date(s.completedAt) >= start);
    } else if (projectRange === "Monthly") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      start.setHours(0, 0, 0, 0);
      filtered = sessions.filter((s) => new Date(s.completedAt) >= start);
    }

    const grouped: Record<string, number> = {};
    filtered.forEach((s) => {
      grouped[s.labelName] = (grouped[s.labelName] || 0) + s.durationSec;
    });

    const total = Object.values(grouped).reduce((a, b) => a + b, 0);
    if (total === 0) return [];

    return Object.entries(grouped)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, sec]) => ({
        name,
        time: fmtSec(sec),
        percent: Math.round((sec / total) * 100),
        color: "bg-accent",
      }));
  }, [sessions, projectRange]);

  // Zero state fallback
  const zeroStat: StatData = { time: "0h 0m", subtext: "0 sessions" };
  const displayStats = stats ?? {
    today: zeroStat,
    thisWeek: zeroStat,
    thisMonth: zeroStat,
    total: zeroStat,
    avg: { time: "0m", subtext: "per session" },
    streak: { current: 0, longest: 0 },
    monthlyHours: 0,
    isGrandmaster: false,
    leaderboardRank: 1,
  };

  return (
    <div className="relative flex-grow py-10 px-4 sm:px-6 lg:px-8 bg-background select-none">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-none w-full space-y-6">
        {/* Row 1 — Stat Cards */}
        {statsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full shrink-0">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="premium-card px-4 py-6 bg-card border-border animate-pulse h-[110px]" />
            ))}
          </div>
        ) : (
          <MiniStatRow
            today={displayStats.today}
            thisWeek={displayStats.thisWeek}
            thisMonth={displayStats.thisMonth}
            total={displayStats.total}
            avg={displayStats.avg}
            streak={displayStats.streak}
          />
        )}

        {/* Row 2 — Focus Profile Cards (Rank, Level, Streak side-by-side horizontally) */}
        <div className="w-full shrink-0">
          <FocusProfile
            user={user}
            monthlyHours={displayStats.monthlyHours ?? 0}
            leaderboardRank={displayStats.leaderboardRank ?? 1}
            streak={displayStats.streak}
            sessions={sessions}
            loading={statsLoading || sessionLoading}
          />
        </div>

        {/* Row 3 — Heatmap Merged with Calendar */}
        <div className="w-full shrink-0">
          <ActivityHeatmap
            sessions={sessions}
            loading={sessionLoading}
            currentMonthLabel={formatMonthLabel(calYear, calMonth)}
            focusDays={focusDays}
            completedGoalDays={completedGoalDays}
            onPrevMonth={handlePrevMonth}
            onNextMonth={handleNextMonth}
          />
        </div>

        {/* Row 4 — Project & Time Summary Cards side-by-side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch min-h-[460px] w-full">
          <div className="h-full">
            <ProjectDistribution
              range={projectRange}
              setRange={setProjectRange}
              data={projectData}
              loading={sessionLoading}
            />
          </div>
          <div className="h-full">
            <SummaryBarChart
              focusRange={summaryRange}
              setFocusRange={handleSetSummaryRange}
              summaryMode={summaryMode}
              setSummaryMode={setSummaryMode}
              graphData={summaryChartData}
              maxValue={maxValue}
              periodLabel={periodLabel}
              onPrev={() => setPeriodOffset((o) => o - 1)}
              onNext={() => setPeriodOffset((o) => Math.min(o + 1, 0))}
              loading={sessionLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
