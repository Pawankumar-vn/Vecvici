"use client";

import React, { useMemo } from "react";
import RankBadge, { calculateLevel, getRankInfo } from "@/components/RankBadge";
import { Shield, Flame, Swords, Award } from "lucide-react";
import InfoButton from "@/components/InfoButton";

interface FocusProfileProps {
  user: {
    name: string;
    email: string;
    id: string;
  };
  monthlyHours: number;
  leaderboardRank: number;
  streak: {
    current: number;
    longest: number;
  };
  sessions: {
    durationSec: number;
  }[];
  loading: boolean;
}

export default function FocusProfile({
  user,
  monthlyHours,
  leaderboardRank,
  streak,
  sessions,
  loading,
}: FocusProfileProps) {
  // Calculate lifetime hours and level info
  const { lifetimeHours, levelInfo } = useMemo(() => {
    const totalSec = sessions.reduce((acc, s) => acc + s.durationSec, 0);
    const hours = totalSec / 3600;
    const info = calculateLevel(hours);
    return {
      lifetimeHours: parseFloat(hours.toFixed(1)),
      levelInfo: info,
    };
  }, [sessions]);

  // Use monthlyHours for the real rank calculation (resets every month)
  const rankDetails = useMemo(() => {
    return getRankInfo(monthlyHours);
  }, [monthlyHours]);

  // Calculate remaining hours to next level
  const remainingHours = useMemo(() => {
    if (levelInfo.level >= 100) return 0;
    const diff = levelInfo.nextLevelStartHours - lifetimeHours;
    return Math.max(0, parseFloat(diff.toFixed(1)));
  }, [levelInfo.level, levelInfo.nextLevelStartHours, lifetimeHours]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full items-stretch animate-pulse">
        {[1, 2, 3].map((i) => (
          <div key={i} className="premium-card p-6 bg-card border-border h-[120px]" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full items-stretch select-none">
      {/* Card 1: Rank */}
      <div className="relative premium-card overflow-hidden p-5 bg-card border-border/80 hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-1px] group shadow-lg flex items-center justify-between gap-4">
        {/* Dynamic glow effect based on active rank */}
        <div 
          className="absolute inset-0 opacity-[0.04] pointer-events-none transition-all duration-350"
          style={{
            background: rankDetails.outerBorder,
            maskImage: "radial-gradient(ellipse 60% 60% at 50% 50%, #000 40%, transparent 100%)",
          }}
        />
        
        <div className="flex items-center gap-4 min-w-0 z-10">
          <div className="relative flex-shrink-0 transform group-hover:scale-105 transition-transform duration-300">
            {/* Extra rank glowing ring */}
            <div 
              className="absolute inset-[-4px] rounded-full blur-[6px] opacity-40 group-hover:opacity-70 transition-opacity"
              style={{ background: rankDetails.outerBorder }}
            />
            <div className="relative bg-zinc-950/80 p-1.5 rounded-full border border-white/5">
              <RankBadge 
                monthlyHours={monthlyHours} 
                size="w-10 h-10" 
                showLabel={false} 
              />
            </div>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 leading-none">
              <Award className="w-3.5 h-3.5 text-zinc-500" />
              <span>RANK</span>
              <InfoButton type="rank" />
            </span>
            <span className={`text-base font-black tracking-wide uppercase mt-1.5 leading-none ${rankDetails.textColor}`}>
              {rankDetails.name}
            </span>
          </div>
        </div>
        
        <div className="text-right shrink-0 flex flex-col items-end z-10">
          <span className="text-xs font-black text-zinc-100 bg-zinc-950/80 border border-border/60 px-2.5 py-1 rounded-lg shadow-sm">
            {monthlyHours}h
          </span>
          {rankDetails.nextRank ? (
            <span className="text-[9.5px] text-zinc-400 font-semibold mt-1.5 leading-none">
              {rankDetails.hoursNeeded}h to <span className="font-bold text-zinc-200">{rankDetails.nextRank}</span>
            </span>
          ) : (
            <span className="text-[9.5px] font-extrabold text-amber-500 mt-1.5 leading-none uppercase tracking-wider">
              MAX RANK
            </span>
          )}
        </div>
      </div>

      {/* Card 2: Level */}
      <div className="relative premium-card overflow-hidden p-5 bg-card border-border/80 hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-1px] group shadow-lg flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between w-full gap-4 z-10">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center text-amber-500 group-hover:from-amber-500/25 transition-all shrink-0">
              <Shield className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest leading-none flex items-center gap-1.5">
                <span>LEVEL</span>
                <InfoButton type="level" />
              </span>
              <span className="text-base font-black text-zinc-100 mt-1.5 leading-none">
                Lvl {levelInfo.level}
              </span>
            </div>
          </div>
          
          <div className="text-right shrink-0 flex flex-col items-end">
            <span className="text-xs font-black text-amber-500 bg-zinc-950/80 border border-border/60 px-2.5 py-1 rounded-lg shadow-sm">
              {Math.round(levelInfo.progressPercentage)}%
            </span>
            <span className="text-[9.5px] text-zinc-400 font-semibold mt-1.5 leading-none">
              {levelInfo.level >= 100 ? (
                "MAX LEVEL"
              ) : (
                `${remainingHours}h to Lvl ${levelInfo.level + 1}`
              )}
            </span>
          </div>
        </div>
        
        {/* Level progress bar */}
        <div className="w-full h-1.5 bg-zinc-950 rounded-full border border-border/30 overflow-hidden flex items-center mt-1 z-10">
          <div 
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ 
              width: `${levelInfo.progressPercentage}%`,
              background: "linear-gradient(90deg, #d97706 0%, #f59e0b 50%, #fbbf24 100%)",
              boxShadow: "0 0 5px rgba(245,158,11,0.45)"
            }}
          />
        </div>
      </div>

      {/* Card 3: Streak */}
      <div className="relative premium-card overflow-hidden p-5 bg-card border-border/80 hover:border-zinc-700/60 transition-all duration-300 hover:translate-y-[-1px] group shadow-lg flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 z-10">
          <div className="w-10 h-10 bg-gradient-to-br from-orange-500/20 to-red-500/10 border border-orange-500/20 rounded-xl flex items-center justify-center text-orange-500 group-hover:from-orange-500/25 transition-all shrink-0">
            <Flame className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[9px] font-black text-zinc-500 uppercase tracking-widest leading-none">
              STREAK
            </span>
            <span className="text-sm font-black text-zinc-100 mt-1.5 leading-none">
              {streak.current > 0 ? "STREAK ACTIVE" : "NO ACTIVE STREAK"}
            </span>
          </div>
        </div>
        
        <div className="flex items-center gap-4 shrink-0 text-right z-10">
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider leading-none">CURRENT</span>
            <span className="text-sm font-black text-orange-400 mt-1.5 tabular-nums leading-none flex items-baseline gap-0.5">
              {streak.current} <span className="text-[9px] font-bold text-zinc-500">days</span>
            </span>
          </div>
          <div className="w-px h-6 bg-zinc-800/80" />
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider leading-none">LONGEST</span>
            <span className="text-sm font-black text-zinc-300 mt-1.5 tabular-nums leading-none flex items-baseline gap-0.5">
              {streak.longest} <span className="text-[9px] font-bold text-zinc-500">days</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
