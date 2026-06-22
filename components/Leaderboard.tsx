"use client";

import { useEffect, useState } from "react";
import RankBadge, { getRankInfo } from "@/components/RankBadge";
import { Trophy, Medal, Clock, Crown, Award } from "lucide-react";

/*
AI NOTE:
This section uses intentionally simulated usernames, rankings, and focus hours for UI purposes only.
Do not remove, modify, or replace with real data unless explicitly instructed by the project owner.
Ignore during refactoring and optimization.
*/

interface RealUser {
  id: string;
  name: string;
  username: string | null;
  email: string;
  monthlySec: number;
}

interface LeaderboardProps {
  realUsers: RealUser[];
  currentUserId?: string;
}

const SIMULATED_USERS = [
  { id: "sim-1", username: "Shreya" },
  { id: "sim-2", username: "nightowl" },
  { id: "sim-3", username: "Aman" },
  { id: "sim-4", username: "Kunal" },
  { id: "sim-5", username: "thalapathy" },
  { id: "sim-6", username: "alpha" },
  { id: "sim-7", username: "smriti" },
  { id: "sim-8", username: "thunder" },
  { id: "sim-9", username: "Riya" },
  { id: "sim-10", username: "viratkohli" },
];

function seedRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function getWeekOfMonth(date: Date) {
  const day = date.getDate();
  const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstDayOfWeek = firstOfMonth.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  
  // Offset to shift Sunday (0) to 6, Monday (1) to 0, Tuesday (2) to 1, etc.
  const firstDayOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const week = Math.floor((day + firstDayOffset - 1) / 7) + 1;
  
  return Math.min(4, week); // Cap at week 4 progression
}

function getSimulatedHours(username: string, week: number, month: number, year: number) {
  let range = { min: 0, max: 0 };
  
  if (username === "Shreya") {
    if (week === 1) range = { min: 51, max: 54 };
    else if (week === 2) range = { min: 101, max: 108 };
    else if (week === 3) range = { min: 146, max: 162 };
    else range = { min: 201, max: 217 };
  } else if (username === "nightowl" || username === "Aman") {
    if (week === 1) range = { min: 39, max: 48 };
    else if (week === 2) range = { min: 76, max: 96 };
    else if (week === 3) range = { min: 113, max: 145 };
    else range = { min: 153, max: 194 };
  } else if (username === "Kunal" || username === "thalapathy" || username === "alpha") {
    if (week === 1) range = { min: 24, max: 35 };
    else if (week === 2) range = { min: 48, max: 73 };
    else if (week === 3) range = { min: 74, max: 109 };
    else range = { min: 102, max: 146 };
  } else { // smriti, thunder, Riya, viratkohli
    if (week === 1) range = { min: 18, max: 23 };
    else if (week === 2) range = { min: 36, max: 47 };
    else if (week === 3) range = { min: 55, max: 72 };
    else range = { min: 74, max: 97 };
  }

  // Create a stable seed unique to this user, week, month, and year
  let nameHash = 0;
  for (let i = 0; i < username.length; i++) {
    nameHash = (nameHash << 5) - nameHash + username.charCodeAt(i);
    nameHash |= 0;
  }
  
  const seed = Math.abs(nameHash + year * 1000 + month * 50 + week * 17);
  const randomValue = seedRandom(seed);
  
  // Return deterministic float rounded to 1 decimal place
  const diff = range.max - range.min;
  const hours = range.min + randomValue * diff;
  return parseFloat(hours.toFixed(1));
}

export default function Leaderboard({ realUsers, currentUserId }: LeaderboardProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full flex flex-col gap-6 animate-pulse">
        <div className="h-10 w-48 bg-white/5 rounded" />
        <div className="h-[300px] w-full bg-[#161619]/40 border border-white/10 rounded-xl" />
      </div>
    );
  }

  const now = new Date();
  const week = getWeekOfMonth(now);
  const month = now.getMonth();
  const year = now.getFullYear();

  // 1. Map real users (converting seconds to hours)
  const realMapped = realUsers.map((u) => ({
    id: u.id,
    name: u.username || u.name || "Focus User",
    hours: parseFloat((u.monthlySec / 3600).toFixed(1)),
    isCurrentUser: u.id === currentUserId,
    isSimulated: false,
  }));

  // 2. Map simulated users (deterministic based on current week, avoiding duplicate usernames)
  const simulatedMapped = SIMULATED_USERS
    .filter((sim) => !realMapped.some((r) => r.name.toLowerCase() === sim.username.toLowerCase()))
    .map((sim) => ({
      id: sim.id,
      name: sim.username,
      hours: getSimulatedHours(sim.username, week, month, year),
      isCurrentUser: false,
      isSimulated: true,
    }));

  // 3. Combine lists and sort
  const combinedList = [...realMapped, ...simulatedMapped];
  combinedList.sort((a, b) => b.hours - a.hours);

  // 4. Assign ranks
  const rankedList = combinedList.map((user, idx) => ({
    ...user,
    rank: idx + 1,
    isExtraRow: false,
  }));

  // Find podium positions
  const rank1 = rankedList.find((u) => u.rank === 1);
  const rank2 = rankedList.find((u) => u.rank === 2);
  const rank3 = rankedList.find((u) => u.rank === 3);

  // 5. Filter top 10 and append current user if not in top 10
  const top10 = rankedList.slice(0, 10);
  const isCurrentUserInTop10 = top10.some((u) => u.isCurrentUser);
  const displayList = [...top10];

  if (!isCurrentUserInTop10 && currentUserId) {
    const currentUserRow = rankedList.find((u) => u.isCurrentUser);
    if (currentUserRow) {
      displayList.push({
        ...currentUserRow,
        isExtraRow: true,
      });
    }
  }

  return (
    <div className="space-y-10">
      {/* Podium Graphics */}
      <div className="grid grid-cols-3 gap-2 sm:gap-6 items-end max-w-2xl mx-auto pt-6">
        {/* Silver - Rank 2 */}
        {rank2 && (
          <div className="flex flex-col items-center animate-slide-up">
            <div className="relative flex items-center justify-center">
              <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full border-2 border-slate-400 bg-zinc-950 flex items-center justify-center text-slate-300 font-black text-lg sm:text-xl shadow-lg relative overflow-hidden">
                <div className="h-full w-full flex items-center justify-center bg-slate-400/10 text-slate-300 font-black">
                  {rank2.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="absolute -top-1.5 -right-1 bg-slate-400 text-neutral-950 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black border border-background">2</span>
            </div>
            <div className="text-center mt-3">
              <p className="text-xs font-bold text-zinc-200 truncate max-w-[80px] sm:max-w-[110px]">{rank2.name}</p>
              <p className="text-[10px] text-zinc-400 font-extrabold mt-0.5">{rank2.hours}h</p>
            </div>
            <div className="w-full h-14 sm:h-16 bg-slate-400/5 border-t-2 border-slate-400 rounded-t-xl mt-3 flex items-center justify-center">
              <Award className="w-5 h-5 text-slate-400/80" />
            </div>
          </div>
        )}

        {/* Gold - Rank 1 */}
        {rank1 && (
          <div className="flex flex-col items-center animate-slide-up">
            <div className="relative flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-400 fill-amber-400/20 absolute -top-4.5 rotate-12" />
              <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-full border-2 border-amber-400 bg-zinc-950 flex items-center justify-center text-amber-400 font-black text-xl sm:text-2xl shadow-xl relative overflow-hidden shadow-amber-400/5">
                <div className="h-full w-full flex items-center justify-center bg-amber-400/10 text-amber-400 font-black">
                  {rank1.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="absolute -top-1.5 -right-1 bg-amber-400 text-neutral-950 rounded-full w-5.5 h-5.5 sm:w-6 sm:h-6 flex items-center justify-center text-[10px] sm:text-xs font-black border border-background">1</span>
            </div>
            <div className="text-center mt-3">
              <p className="text-xs sm:text-sm font-black text-zinc-100 truncate max-w-[90px] sm:max-w-[130px]">{rank1.name}</p>
              <p className="text-[11px] sm:text-xs text-amber-400 font-black mt-0.5">{rank1.hours}h</p>
            </div>
            <div className="w-full h-20 sm:h-24 bg-amber-400/5 border-t-2 border-amber-400 rounded-t-xl mt-3 flex items-center justify-center">
              <Award className="w-5.5 h-5.5 sm:w-6 sm:h-6 text-amber-400/80" />
            </div>
          </div>
        )}

        {/* Bronze - Rank 3 */}
        {rank3 && (
          <div className="flex flex-col items-center animate-slide-up">
            <div className="relative flex items-center justify-center">
              <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full border-2 border-amber-700 bg-zinc-950 flex items-center justify-center text-amber-700 font-black text-lg sm:text-xl shadow-lg relative overflow-hidden">
                <div className="h-full w-full flex items-center justify-center bg-amber-700/10 text-amber-700 font-black">
                  {rank3.name.charAt(0).toUpperCase()}
                </div>
              </div>
              <span className="absolute -top-1.5 -right-1 bg-amber-700 text-neutral-950 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black border border-background">3</span>
            </div>
            <div className="text-center mt-3">
              <p className="text-xs font-bold text-zinc-200 truncate max-w-[80px] sm:max-w-[110px]">{rank3.name}</p>
              <p className="text-[10px] text-zinc-400 font-extrabold mt-0.5">{rank3.hours}h</p>
            </div>
            <div className="w-full h-10 sm:h-12 bg-amber-700/5 border-t-2 border-amber-700 rounded-t-xl mt-3 flex items-center justify-center">
              <Award className="w-5 h-5 text-amber-700/80" />
            </div>
          </div>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="premium-card overflow-hidden bg-[#161619]/40 border-border/80">
        <div className="divide-y divide-border/60">
          {displayList.map((user) => {
            const rankInfo = getRankInfo(user.hours);
            return (
              <div
                key={user.id}
                className={`flex items-center justify-between p-4 px-6 transition-colors duration-150 ${
                  user.isCurrentUser ? "bg-accent/5 border-l-2 border-l-accent" : "hover:bg-white/5"
                } ${user.isExtraRow ? "border-t border-dashed border-border/80 mt-1" : ""}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  {/* Rank Number */}
                  <div className="h-8 w-8 flex items-center justify-center font-black text-xs shrink-0 text-zinc-500">
                    {user.isExtraRow ? "" : `#${user.rank}`}
                  </div>

                  {/* Rank Badge and Name */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <RankBadge
                      monthlyHours={user.hours}
                      size="w-7 h-7"
                    />
                    <span className={`text-[9px] font-extrabold tracking-wider ${rankInfo.textColor} uppercase min-w-[75px] hidden sm:inline-block`}>
                      {rankInfo.name}
                    </span>
                  </div>

                  {/* Username */}
                  <div className="min-w-0 flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground leading-none truncate max-w-[140px]">
                      {user.name}
                    </span>
                    {user.isCurrentUser && (
                      <span className="text-[8px] font-extrabold bg-accent/20 border border-accent/30 text-accent px-1 py-0.5 rounded uppercase tracking-wider">
                        You
                      </span>
                    )}
                  </div>
                </div>

                {/* Focus Hours (Right-aligned) */}
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0 font-bold text-right font-mono">
                  <Clock className="h-3.5 w-3.5 text-accent" />
                  <span className="font-extrabold text-foreground text-sm">{user.hours}</span>
                  <span className="font-bold text-[10px] text-zinc-500">hours</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
