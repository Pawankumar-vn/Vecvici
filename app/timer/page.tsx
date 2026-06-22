"use client";

import { useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Edit2,
  Check,
  ChevronUp,
  ChevronDown,
  Tag,
  Timer as TimerIcon,
  Sparkles,
} from "lucide-react";
import { useTimer } from "@/components/TimerProvider";
import InfoButton from "@/components/InfoButton";



function getWedgePath(progressValue: number, r: number): string {
  if (progressValue <= 0) return "";
  if (progressValue >= 100) progressValue = 99.99;
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (progressValue / 100) * 2 * Math.PI;
  const x1 = Math.round((200 + r * Math.cos(startAngle)) * 100) / 100;
  const y1 = Math.round((200 + r * Math.sin(startAngle)) * 100) / 100;
  const x2 = Math.round((200 + r * Math.cos(endAngle)) * 100) / 100;
  const y2 = Math.round((200 + r * Math.sin(endAngle)) * 100) / 100;
  const largeArcFlag = progressValue > 50 ? 1 : 0;
  return `M 200 200 L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
}

export default function TimerPage() {
  const {
    focusTime,
    timeLeft,
    isRunning,
    labels,
    selectedLabelId,
    activeLabelName,
    labelsLoading,
    sessions,
    sessionsLoading,
    isSaving,
    completedHours,
    dailyGoalHours,
    secondsElapsed,
    setSelectedLabelId,
    toggleTimer,
    resetTimer,
    adjustTime,
    logSession,
    deleteSession,
    addLabel,
    deleteLabel,
    updateLabel,
    setGoalHours,
  } = useTimer();

  const [newLabelName, setNewLabelName] = useState("");
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [editingLabelName, setEditingLabelName] = useState("");

  const handleAddLabel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabelName.trim() || isRunning) return;
    const name = newLabelName.trim();
    setNewLabelName("");
    await addLabel(name);
  };

  const handleDeleteLabel = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteLabel(id);
  };

  const startEditingLabel = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingLabelId(id);
    setEditingLabelName(name);
  };

  const saveLabelEdit = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!editingLabelName.trim()) return;
    await updateLabel(id, editingLabelName);
    setEditingLabelId(null);
  };

  const progressPercentage = Math.min(100, Math.round((completedHours / dailyGoalHours) * 100));

  const minutes = Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (timeLeft % 60).toString().padStart(2, "0");
  const progress = ((focusTime - timeLeft) / focusTime) * 100;

  // Generate 80 ticks for the clock face
  const totalTicks = 80;
  const ticks = [];
  for (let i = 0; i < totalTicks; i++) {
    const angle = (i / totalTicks) * 360 - 90;
    const angleRad = (angle * Math.PI) / 180;
    const r1 = 152;
    const r2 = 172;
    ticks.push({
      x1: Math.round((200 + r1 * Math.cos(angleRad)) * 1000) / 1000,
      y1: Math.round((200 + r1 * Math.sin(angleRad)) * 1000) / 1000,
      x2: Math.round((200 + r2 * Math.cos(angleRad)) * 1000) / 1000,
      y2: Math.round((200 + r2 * Math.sin(angleRad)) * 1000) / 1000,
      index: i,
    });
  }

  return (
    <div className="relative flex-grow pt-12 pb-6 lg:pt-10 lg:pb-4 px-4 sm:px-6 lg:px-8 bg-background select-none">
      {/* Subtle Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Unified Top Header Row */}
        <div className="flex justify-between items-center border-b border-border/60 pb-4 mb-10 lg:pb-4 lg:mb-8">
          <div>
            <h1 className="text-xl font-black text-foreground tracking-tight flex items-center gap-2">
              <TimerIcon className="h-5.5 w-5.5 text-accent animate-pulse" />
              <span>Deep Work Workspace</span>
              <InfoButton type="timer" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Eliminate distractions. Build daily consistency ratios.
            </p>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-start">
          {/* LEFT: TIMER (col-span-7) */}
          <div className="lg:col-span-7 premium-card p-6 bg-card border-border/80 flex flex-col items-center justify-between gap-6 lg:h-[580px] min-h-[520px] relative overflow-hidden">

            {/* Dial dial container */}
            <div className="relative flex items-center justify-center w-[280px] h-[280px] sm:w-[320px] sm:h-[320px] lg:w-[310px] lg:h-[310px] z-10">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-2xl"
                viewBox="0 0 400 400"
              >
                <defs>
                  <radialGradient id="accentWedgeGradient" cx="200" cy="200" r="172" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
                    <stop offset="65%" stopColor="#10b981" stopOpacity="0.04" />
                    <stop offset="90%" stopColor="#10b981" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.35" />
                  </radialGradient>
                  <filter id="accentGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <mask id="ringMask">
                    {/* Fill white over the ring area, black to clip the center */}
                    <rect x="0" y="0" width="400" height="400" fill="black" />
                    <circle cx="200" cy="200" r="172" fill="white" />
                    <circle cx="200" cy="200" r="148" fill="black" />
                  </mask>
                </defs>

                {/* Base outer boundary circle */}
                <circle cx="200" cy="200" r="179" fill="none" stroke="rgba(255,255,255,0.015)" strokeWidth="1" />
                
                {/* Accent wedge gradient sector masked to form a ring */}
                {progress > 0 && (
                  <path 
                    d={getWedgePath(progress, 172)} 
                    fill="url(#accentWedgeGradient)" 
                    mask="url(#ringMask)"
                  />
                )}

                {/* Ticks/Spokes */}
                {ticks.map((tick) => {
                  const tickPercent = (tick.index / totalTicks) * 100;
                  const isActive = tickPercent <= progress;
                  return (
                    <line
                      key={tick.index}
                      x1={tick.x1}
                      y1={tick.y1}
                      x2={tick.x2}
                      y2={tick.y2}
                      stroke={isActive ? "#10b981" : "rgba(255, 255, 255, 0.12)"}
                      strokeWidth={isActive ? "2" : "1.2"}
                      filter={isActive ? "url(#accentGlowFilter)" : undefined}
                      className="transition-[stroke] duration-300"
                    />
                  );
                })}
              </svg>

              <div className="flex flex-col items-center justify-center z-10 text-center select-none relative">
                {/* Subtle chevrons positioning absolute relative to time digits */}
                {!isRunning && (
                  <button
                    onClick={() => adjustTime(5 * 60)}
                    className="absolute -top-12 text-zinc-500 hover:text-accent hover:scale-110 active:scale-95 transition-all cursor-pointer z-20"
                    title="Add 5 minutes"
                  >
                    <ChevronUp className="w-8 h-8" />
                  </button>
                )}

                <div className="relative flex items-baseline">
                  <span className="text-[3.25rem] sm:text-[3.75rem] font-light tracking-normal tabular-nums text-white leading-none">
                    {minutes}:{seconds}
                  </span>
                </div>

                {!isRunning && (
                  <button
                    onClick={() => adjustTime(-5 * 60)}
                    disabled={focusTime <= 5 * 60}
                    className="absolute -bottom-12 text-zinc-500 hover:text-accent hover:scale-110 active:scale-95 disabled:opacity-0 disabled:pointer-events-none transition-all cursor-pointer z-20"
                    title="Subtract 5 minutes"
                  >
                    <ChevronDown className="w-8 h-8" />
                  </button>
                )}

                <span className="text-[11px] font-bold uppercase tracking-[0.25em] mt-3 text-accent truncate max-w-[200px] flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></span>
                  {activeLabelName}
                </span>
              </div>
            </div>

            {/* Unified Sleek Controls Dock */}
            <div className="flex items-center gap-5 z-10 lg:mt-0 mt-2">
              <button
                onClick={resetTimer}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-900 border border-border text-zinc-400 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 hover:scale-105 transition-all active:scale-95 cursor-pointer shadow-sm"
                title="Reset Timer"
              >
                <RotateCcw className="w-4.5 h-4.5" />
              </button>
              
              <button
                onClick={toggleTimer}
                className="w-14 h-14 flex items-center justify-center rounded-full text-neutral-950 font-bold shadow-lg transition-all active:scale-95 hover:scale-105 bg-accent hover:bg-[#34d399] shadow-accent/10 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] cursor-pointer"
              >
                {isRunning ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                )}
              </button>
              
              <button
                onClick={() => logSession()}
                disabled={secondsElapsed.current === 0 || isSaving}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-900 border border-border text-zinc-400 hover:text-accent hover:border-accent/40 hover:bg-zinc-800 hover:scale-105 disabled:hover:scale-100 disabled:hover:bg-zinc-900 transition-all active:scale-95 disabled:opacity-30 disabled:hover:text-zinc-400 cursor-pointer shadow-sm"
                title="Log Focus Session"
              >
                <Check
                  className={`w-4.5 h-4.5 ${isSaving ? "animate-pulse text-accent" : ""}`}
                />
              </button>
            </div>

            {/* Daily Target Progress Bar Card */}
            <div className="w-full lg:mt-0 mt-4 space-y-2 lg:space-y-1.5 border-t border-border/40 pt-4 lg:pt-3 z-10">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1 text-xs font-bold text-muted-foreground">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  <span>Daily Target Progress</span>
                </span>
                
                {/* Goal Adjustment Pill */}
                <div className="flex items-center bg-[#111113]/90 border border-border/85 rounded-xl p-1 gap-1.5 shadow-sm text-xs font-semibold">
                  <button 
                    onClick={() => setGoalHours(Math.max(1, dailyGoalHours - 1))}
                    className="w-5 h-5 flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                  >
                    <span className="leading-none text-[10px] font-black">−</span>
                  </button>
                  <span className="text-[9px] font-black text-zinc-300 w-16 text-center tabular-nums uppercase tracking-wider">
                    {dailyGoalHours}h / Day
                  </span>
                  <button 
                    onClick={() => setGoalHours(Math.min(12, dailyGoalHours + 1))}
                    className="w-5 h-5 flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                  >
                    <span className="leading-none text-[10px] font-black">+</span>
                  </button>
                </div>
              </div>

              {/* Progress Text & Percent */}
              <div className="flex justify-between items-center text-[10px] text-zinc-400 font-bold">
                <span>FOCUS TIME TODAY</span>
                <span className="text-accent">{completedHours}h / {dailyGoalHours}h ({progressPercentage}%)</span>
              </div>

              <div className="w-full h-2 rounded-full bg-zinc-900 border border-border overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-500 rounded-full"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
              <p className="text-[10px] text-zinc-500">
                {progressPercentage >= 100 
                  ? "🎉 Daily target completed! Outstanding focus today." 
                  : "Keep going. Each logged session build momentum."}
              </p>
            </div>
          </div>

          {/* RIGHT: PANELS (col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6 lg:gap-5 w-full">
            {/* Category / Labels Card */}
            <div className="premium-card p-6 lg:p-5 bg-card border-border/80 flex flex-col gap-4 lg:gap-3 h-[308px] lg:h-[280px] w-full shrink-0">
              <h3 className="text-xs font-bold text-zinc-200 flex items-center gap-2 shrink-0">
                <Tag className="w-4 h-4 text-accent" />
                <span>Setup Label</span>
              </h3>
              <form onSubmit={handleAddLabel} className="flex gap-2.5 items-center">
                <input
                  type="text"
                  placeholder="Create new label..."
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  disabled={isRunning}
                  className="flex-1 premium-input px-3.5 py-2.5 text-xs placeholder-zinc-600 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isRunning || !newLabelName.trim()}
                  className="w-9 h-9 rounded-xl bg-zinc-900 border border-border flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-700 transition-all cursor-pointer disabled:opacity-40 shrink-0"
                >
                  <Plus className="w-4.5 h-4.5" />
                </button>
              </form>

              <div className="flex-grow overflow-y-auto space-y-1.5 pr-0.5 no-scrollbar">
                {labelsLoading ? (
                  <span className="text-xs text-zinc-500 block text-center py-4">
                    Loading labels...
                  </span>
                ) : labels.length === 0 ? (
                  <span className="text-xs text-zinc-500 block text-center py-4">
                    No labels set. Add one to track focus categories.
                  </span>
                ) : (
                  labels.map((l) => (
                    <div
                      key={l.id}
                      onClick={() => !isRunning && setSelectedLabelId(l.id)}
                      className={`flex justify-between items-center px-3.5 py-2.5 rounded-lg border transition-all ${
                        selectedLabelId === l.id
                          ? "bg-accent/10 border-accent/40 text-accent font-semibold"
                          : "bg-[#111113] border-border text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 hover:bg-zinc-800/40"
                      } ${!isRunning ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
                    >
                      <div className="flex-1 mr-2 min-w-0">
                        {editingLabelId === l.id ? (
                          <input
                            type="text"
                            value={editingLabelName}
                            onChange={(e) => setEditingLabelName(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-[#1C1C1F] border border-border rounded px-2 py-0.5 text-xs text-zinc-100 focus:outline-none focus:border-accent"
                            autoFocus
                          />
                        ) : (
                          <span className="text-xs font-bold block truncate">
                            {l.name}
                          </span>
                        )}
                      </div>
                      {!isRunning && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {editingLabelId === l.id ? (
                            <button
                              onClick={(e) => saveLabelEdit(l.id, e)}
                              className="p-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) =>
                                startEditingLabel(l.id, l.name, e)
                              }
                              className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDeleteLabel(l.id, e)}
                            className="p-1 text-zinc-500 hover:text-rose-400 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Session Telemetry Logs */}
            <div className="premium-card p-6 bg-card border-border/80 flex flex-col overflow-hidden h-[308px] lg:h-[280px] w-full shrink-0">
              <div className="flex justify-between items-center mb-4 shrink-0">
                <h3 className="text-xs font-bold text-zinc-200">
                  Session Telemetry
                </h3>
                <span className="text-[10px] font-bold bg-accent/10 text-accent px-2.5 py-0.5 rounded-full border border-accent/20">
                  {sessions.length} Logged
                </span>
              </div>
              <div className="flex-grow overflow-y-auto pr-0.5 no-scrollbar">
                {sessionsLoading ? (
                  <div className="h-full flex items-center justify-center text-zinc-500 py-10">
                    <span className="text-xs font-medium">Loading sessions...</span>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-10 text-zinc-500">
                    <span className="text-xs font-medium">
                      No sessions recorded today. Enter focus space to track progress.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5 pr-0.5">
                    {sessions.map((s) => (
                      <div
                        key={s.id}
                        className="flex justify-between items-center px-3.5 py-2.5 rounded-lg bg-[#111113] border border-border group hover:border-zinc-700 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                          <span className="text-xs text-zinc-200 font-bold truncate">
                            {s.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-[10px] font-black text-zinc-400 bg-zinc-800/40 px-2 py-0.5 rounded border border-border">
                            {s.duration}
                          </span>
                          <button
                            onClick={() => deleteSession(s.id)}
                            className="text-zinc-500 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
