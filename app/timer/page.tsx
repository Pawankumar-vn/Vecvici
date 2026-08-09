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
  ChevronLeft,
  ChevronRight,
  Tag,
  Timer as TimerIcon,
  Sparkles,
  TrendingUp,
  Activity,
  Layers
} from "lucide-react";
import { useTimer } from "@/components/TimerProvider";
import InfoButton from "@/components/InfoButton";
import { motion, AnimatePresence } from "framer-motion";

function formatCompletedAt(isoString?: string): string {
  if (!isoString) return "";
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
  } catch {
    return "";
  }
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

  return (
    <div className="relative flex-grow pt-10 pb-6 px-4 sm:px-6 lg:px-8 bg-background select-none">
      {/* Subtle background grid pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:32px_32px] opacity-70 pointer-events-none" />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Workspace HUD Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-border/60 pb-4 mb-8 gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2.5">
              <TimerIcon className="h-5.5 w-5.5 text-accent animate-pulse" />
              <span>Deep Work Workspace</span>
              <InfoButton type="timer" />
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Eliminate distractions. Calibrate focus cycles. Maintain daily momentum ratios.
            </p>
          </div>

          {/* HUD Status Bar */}
          <div className="flex items-center gap-3 font-mono text-[10px] tracking-wider text-muted-foreground select-none">
            <div className="px-3 py-1.5 rounded-lg bg-card border border-border flex items-center gap-2">
              <Activity className="h-3.5 w-3.5 text-accent animate-pulse" />
              <span>SESSIONS:</span>
              <span className="text-white font-extrabold tabular-nums bg-zinc-800/20 px-1.5 py-0.5 rounded border border-zinc-700/30">{sessions.length}</span>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-card border border-border flex items-center gap-2">
              <TrendingUp className="h-3.5 w-3.5 text-accent" />
              <span>TODAY:</span>
              <span className="text-white font-extrabold tabular-nums bg-zinc-800/20 px-1.5 py-0.5 rounded border border-zinc-700/30">{completedHours}h</span>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: TIMER CONSOLE (col-span-7) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Timer Console Card */}
            <div className="flex flex-col justify-between p-6 premium-card bg-card border-border/85 rounded-xl relative overflow-hidden min-h-[380px] lg:h-[420px]">
              {/* Subtle background grid pattern */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff01_1px,transparent_1px),linear-gradient(to_bottom,#ffffff01_1px,transparent_1px)] bg-[size:32px_32px] opacity-70 pointer-events-none" />
              
              {/* Focus Target Badge */}
              <div className="flex items-center justify-center z-10 mt-2">
                <motion.div
                  layoutId="activeLabelBadge"
                  className={`text-[9.5px] font-mono font-bold uppercase tracking-[0.2em] flex items-center gap-1.5 px-3.5 py-1.5 rounded-full shadow-inner select-none transition-all duration-300 ${
                    isRunning
                      ? "bg-accent/10 border-accent/25 text-accent shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                      : "bg-zinc-900/60 border-border/80 text-zinc-400"
                  } border`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                    isRunning ? "bg-accent animate-pulse" : "bg-zinc-500"
                  }`} />
                  <span className="truncate max-w-[190px]">{activeLabelName}</span>
                </motion.div>
              </div>

              {/* Clean Centered Timer Board */}
              <div className="flex flex-col items-center justify-center w-full flex-1 max-w-[340px] mx-auto z-10 py-4">
                {/* Monospace Countdown Readout */}
                <div className="relative flex items-center justify-center w-full">
                  {/* Horizontal Adjuster buttons */}
                  <AnimatePresence>
                    {!isRunning && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8, x: 10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8, x: 10 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => adjustTime(-5 * 60)}
                        disabled={focusTime <= 5 * 60}
                        className="absolute -left-12 p-1.5 rounded-lg bg-zinc-950/80 border border-zinc-850 hover:border-accent/40 text-zinc-500 hover:text-accent hover:bg-accent/5 disabled:opacity-0 disabled:pointer-events-none transition-all active:scale-90 cursor-pointer shadow-md"
                        title="Subtract 5 minutes"
                      >
                        <ChevronLeft className="w-4.5 h-4.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>

                  <span 
                    className="text-6xl sm:text-7xl font-mono tracking-tight font-extralight text-white leading-none transition-all duration-300 select-none"
                    style={{
                      textShadow: isRunning ? "0 0 20px rgba(16, 185, 129, 0.25)" : "none",
                    }}
                  >
                    {minutes}
                    <span className={`${isRunning ? "animate-pulse" : ""} mx-0.5 text-accent`}>:</span>
                    {seconds}
                  </span>

                  <AnimatePresence>
                    {!isRunning && (
                      <motion.button
                        initial={{ opacity: 0, scale: 0.8, x: -10 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8, x: -10 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => adjustTime(5 * 60)}
                        className="absolute -right-12 p-1.5 rounded-lg bg-zinc-950/80 border border-zinc-855 hover:border-accent/40 text-zinc-500 hover:text-accent hover:bg-accent/5 transition-all active:scale-90 cursor-pointer shadow-md"
                        title="Add 5 minutes"
                      >
                        <ChevronRight className="w-4.5 h-4.5" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Horizontal session progress tracker */}
                <div className="w-full max-w-[240px] mt-6 space-y-1.5">
                  <div className="h-1 rounded-full bg-zinc-900 border border-zinc-800/40 overflow-hidden relative">
                    <div 
                      className="h-full bg-accent transition-all duration-300 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 tracking-wider">
                    <span>SESSION CYCLE</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                </div>
              </div>

              {/* Standard styled controls buttons */}
              <div className="flex items-center justify-center gap-4 py-2 z-10">
                {/* Reset button */}
                <button
                  onClick={resetTimer}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-zinc-900/60 border border-border hover:border-zinc-700 text-zinc-400 hover:text-white transition-all active:scale-95 cursor-pointer shadow-sm hover:bg-zinc-850"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                
                {/* Play / Pause Button */}
                <button
                  onClick={toggleTimer}
                  className={`w-12 h-12 flex items-center justify-center rounded-lg text-zinc-950 font-black transition-all active:scale-95 hover:scale-105 cursor-pointer shadow-[0_4px_12px_rgba(0,0,0,0.2)] ${
                    isRunning 
                      ? "bg-zinc-250 hover:bg-white text-zinc-950" 
                      : "bg-accent hover:bg-[#34d399] text-zinc-950"
                  }`}
                >
                  {isRunning ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>
                
                {/* Log Session Button */}
                <button
                  onClick={() => logSession()}
                  disabled={secondsElapsed.current === 0 || isSaving}
                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-zinc-900/60 border border-border hover:border-accent/40 text-zinc-400 hover:text-accent hover:bg-accent/5 transition-all active:scale-95 disabled:opacity-20 disabled:hover:border-border disabled:hover:text-zinc-400 disabled:hover:bg-zinc-900/60 disabled:cursor-not-allowed cursor-pointer shadow-sm"
                  title="Log Focus Session"
                >
                  <Check
                    className={`w-4.5 h-4.5 ${isSaving ? "animate-pulse text-accent" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Daily Target Progress HUD */}
            <div className="p-5 premium-card bg-card border-border/85 rounded-xl shadow-lg flex flex-col gap-3.5 h-auto lg:h-[140px] justify-between">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2 text-[10px] font-bold text-zinc-350 tracking-wider uppercase font-mono">
                  <Sparkles className="h-4 w-4 text-accent animate-pulse" />
                  <span>Daily Calibration Index</span>
                </span>
                
                {/* Goal Adjuster console */}
                <div className="flex items-center bg-zinc-950/80 border border-border/80 rounded-lg p-0.5 gap-1.5 text-[10px] font-mono shadow-inner">
                  <button 
                    onClick={() => setGoalHours(Math.max(1, dailyGoalHours - 1))}
                    className="w-5 h-5 flex items-center justify-center rounded bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer active:scale-90"
                    title="Decrease Goal"
                  >
                    −
                  </button>
                  <span className="text-[9.5px] font-bold text-zinc-300 w-16 text-center tabular-nums uppercase select-none">
                    {dailyGoalHours}h Goal
                  </span>
                  <button 
                    onClick={() => setGoalHours(Math.min(12, dailyGoalHours + 1))}
                    className="w-5 h-5 flex items-center justify-center rounded bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer active:scale-90"
                    title="Increase Goal"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Progress Text & Percent */}
              <div className="flex justify-between items-end text-[10px] font-mono tracking-wider mt-1">
                <div className="flex flex-col gap-0.5">
                  <span className="text-zinc-500 font-bold text-[8.5px] uppercase">Focus Ratio</span>
                  <span className="text-zinc-200 font-bold tabular-nums">
                    {completedHours}h <span className="text-zinc-650 font-medium">/</span> {dailyGoalHours}h
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <span className="text-[8.5px] text-zinc-500 font-bold uppercase">Calibrated</span>
                  <span className="text-accent font-extrabold text-[11px] tabular-nums bg-accent/5 border border-accent/15 px-2 py-0.5 rounded shadow-sm">
                    {progressPercentage}%
                  </span>
                </div>
              </div>

              {/* Progress Bar Container */}
              <div className="space-y-1.5">
                <div className="w-full h-2 rounded-full bg-zinc-950/80 border border-border/40 overflow-hidden relative shadow-inner">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                  
                  {/* Calibration Ticks Overlay */}
                  <div className="absolute inset-0 flex justify-between pointer-events-none px-3">
                    <span className="w-[1px] h-full bg-zinc-800/30" />
                    <span className="w-[1px] h-full bg-zinc-800/30" />
                    <span className="w-[1px] h-full bg-zinc-700/40" />
                    <span className="w-[1px] h-full bg-zinc-800/30" />
                    <span className="w-[1px] h-full bg-zinc-800/30" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: PANELS (col-span-5) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            {/* Category / Labels Card */}
            <div className="p-5 premium-card bg-card border-border/85 flex flex-col gap-3.5 h-[310px] lg:h-[280px] w-full shrink-0 shadow-lg">
              <h3 className="text-[10px] font-bold text-zinc-300 flex items-center gap-2 shrink-0 tracking-wider uppercase font-mono border-b border-border/60 pb-2">
                <Tag className="w-4 h-4 text-accent" />
                <span>Focus Labels</span>
              </h3>
              
              <form onSubmit={handleAddLabel} className="flex gap-2 items-center">
                <input
                  type="text"
                  placeholder="Create new label..."
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  disabled={isRunning}
                  className="flex-1 px-3.5 py-1.5 text-xs bg-zinc-950/80 border border-border rounded-lg text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-accent/60 focus:shadow-[0_0_10px_rgba(16,185,129,0.05)] transition-all disabled:opacity-40"
                />
                <button
                  type="submit"
                  disabled={isRunning || !newLabelName.trim()}
                  className="w-8.5 h-8.5 rounded-lg bg-zinc-950 border border-border hover:border-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-all cursor-pointer disabled:opacity-30 shrink-0 hover:bg-zinc-900"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="flex-grow overflow-y-auto space-y-1.5 pr-0.5 no-scrollbar">
                {labelsLoading ? (
                  <span className="text-xs text-zinc-500 block text-center py-4 font-mono">
                    Loading labels...
                  </span>
                ) : labels.length === 0 ? (
                  <span className="text-xs text-zinc-500 block text-center py-4 font-mono">
                    No active focus tags setup.
                  </span>
                ) : (
                  labels.map((l) => (
                    <div
                      key={l.id}
                      onClick={() => !isRunning && setSelectedLabelId(l.id)}
                      className={`flex justify-between items-center px-3.5 py-2 rounded-lg border transition-all duration-150 group ${
                        selectedLabelId === l.id
                          ? "bg-accent/10 border-accent/30 text-accent font-semibold"
                          : "bg-[#0E0E10]/40 border-border/70 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200 hover:bg-zinc-800/10"
                      } ${!isRunning ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
                    >
                      <div className="flex-1 mr-2 min-w-0">
                        {editingLabelId === l.id ? (
                          <input
                            type="text"
                            value={editingLabelName}
                            onChange={(e) => setEditingLabelName(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-zinc-900 border border-border rounded px-2 py-0.5 text-xs text-zinc-100 focus:outline-none focus:border-accent"
                            autoFocus
                          />
                        ) : (
                          <span className="text-xs font-semibold truncate flex items-center gap-2">
                            <Tag className={`h-3.5 w-3.5 shrink-0 transition-colors ${selectedLabelId === l.id ? 'text-accent' : 'text-zinc-550 group-hover:text-zinc-400'}`} />
                            <span className="truncate">{l.name}</span>
                            {selectedLabelId === l.id && (
                              <span className="relative flex h-1.5 w-1.5 ml-1">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent"></span>
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                      
                      {!isRunning && (
                        <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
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
                            className="p-1 text-zinc-500 hover:text-rose-455 transition-colors cursor-pointer"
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
            <div className="p-5 premium-card bg-card border-border/85 flex flex-col overflow-hidden h-[310px] lg:h-[280px] w-full shrink-0 shadow-lg">
              <div className="flex justify-between items-center mb-3 shrink-0 border-b border-border/60 pb-2">
                <h3 className="text-[10px] font-bold text-zinc-300 tracking-wider uppercase font-mono flex items-center gap-2">
                  <Layers className="w-4 h-4 text-accent" />
                  <span>Session Telemetry</span>
                </h3>
                <span className="text-[9px] font-bold font-mono bg-accent/10 text-accent border border-accent/20 px-2.5 py-0.5 rounded-full select-none">
                  {sessions.length} Logged
                </span>
              </div>

              <div className="flex-grow overflow-y-auto pr-0.5 no-scrollbar">
                {sessionsLoading ? (
                  <div className="h-full flex items-center justify-center text-zinc-500 py-10">
                    <span className="text-xs font-mono animate-pulse">Loading telemetry...</span>
                  </div>
                ) : sessions.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-10 text-zinc-500 text-center font-mono">
                    <span className="text-xs font-medium">
                      No logs telemetry cached today.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5 pr-0.5 font-mono">
                    <AnimatePresence initial={false}>
                      {sessions.map((s) => (
                        <motion.div
                          key={s.id}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="flex justify-between items-center px-3.5 py-2 rounded-lg bg-zinc-950/40 border border-border/60 group hover:border-zinc-700 hover:bg-zinc-800/10 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[8.5px] text-zinc-500 tabular-nums select-none shrink-0">
                              {formatCompletedAt(s.completedAt)}
                            </span>
                            <span className="relative flex h-1.5 w-1.5 shrink-0">
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                            </span>
                            <span className="text-xs text-zinc-300 font-semibold truncate">
                              {s.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="text-[9px] text-accent bg-accent/5 border border-accent/15 px-2 py-0.5 rounded select-none">
                              {s.duration}
                            </span>
                            <button
                              onClick={() => deleteSession(s.id)}
                              className="text-zinc-500 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer p-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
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
