/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import RankBadge, { getRankInfo } from "@/components/RankBadge";
import { Clock, Crown, Award } from "lucide-react";

/*
AI NOTE:
This section uses simulated usernames and rankings for UI demonstration.
Hours now scale dynamically and realistically based on elapsed day of the month.
*/

interface RealUser {
  id: string;
  name: string;
  username: string | null;
  email: string;
  image?: string | null;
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

function getSimulatedHours(username: string, dayOfMonth: number, month: number, year: number) {
  // Base daily focus pacing rate per user (hours/day)
  let dailyRate = 1.5;
  if (username === "Shreya") dailyRate = 4.3;
  else if (username === "nightowl") dailyRate = 3.6;
  else if (username === "Aman") dailyRate = 3.2;
  else if (username === "Kunal") dailyRate = 2.6;
  else if (username === "thalapathy") dailyRate = 2.3;
  else if (username === "alpha") dailyRate = 2.0;
  else if (username === "smriti") dailyRate = 1.7;
  else if (username === "thunder") dailyRate = 1.5;
  else if (username === "Riya") dailyRate = 1.3;
  else if (username === "viratkohli") dailyRate = 1.0;

  // Create a stable seed unique to this user, day of month, month, and year
  let nameHash = 0;
  for (let i = 0; i < username.length; i++) {
    nameHash = (nameHash << 5) - nameHash + username.charCodeAt(i);
    nameHash |= 0;
  }
  
  const seed = Math.abs(nameHash + year * 1000 + month * 50 + dayOfMonth * 17);
  const randomFactor = (seedRandom(seed) - 0.5) * 0.4; // Small daily jitter between -0.2 and +0.2 hrs/day
  
  // Total hours = (dayOfMonth * dailyRate) + deterministic variation
  const totalHours = Math.max(0.2, (dayOfMonth * (dailyRate + randomFactor)));
  return parseFloat(totalHours.toFixed(1));
}

function UserAvatar({ src, name, className }: { src?: string | null; name: string; className: string }) {
  const [hasError, setHasError] = useState(false);
  const initial = (name || "?").charAt(0).toUpperCase();

  if (src && !hasError) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`object-cover rounded-full ${className}`}
      />
    );
  }

  return (
    <div className={`flex items-center justify-center font-black rounded-full select-none ${className}`}>
      {initial}
    </div>
  );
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
  const dayOfMonth = Math.max(1, now.getDate());
  const month = now.getMonth();
  const year = now.getFullYear();

  // 1. Map real users (converting seconds to hours)
  const realMapped = realUsers.map((u) => ({
    id: u.id,
    name: u.username || u.name || "Focus User",
    image: u.image || null,
    hours: parseFloat((u.monthlySec / 3600).toFixed(1)),
    isCurrentUser: u.id === currentUserId,
    isSimulated: false,
  }));

  // 2. Map simulated users (deterministic based on current day of month, avoiding duplicate usernames)
  const simulatedMapped = SIMULATED_USERS
    .filter((sim) => !realMapped.some((r) => r.name.toLowerCase() === sim.username.toLowerCase()))
    .map((sim) => ({
      id: sim.id,
      name: sim.username,
      image: null as string | null,
      hours: getSimulatedHours(sim.username, dayOfMonth, month, year),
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
                <UserAvatar
                  src={rank2.image}
                  name={rank2.name}
                  className="h-full w-full bg-slate-400/10 text-slate-300"
                />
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
                <UserAvatar
                  src={rank1.image}
                  name={rank1.name}
                  className="h-full w-full bg-amber-400/10 text-amber-400"
                />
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
                <UserAvatar
                  src={rank3.image}
                  name={rank3.name}
                  className="h-full w-full bg-amber-700/10 text-amber-700"
                />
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

                  {/* User Avatar & Rank Badge */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="h-7 w-7 rounded-full overflow-hidden border border-white/10 bg-zinc-900 shrink-0">
                      <UserAvatar
                        src={user.image}
                        name={user.name}
                        className="h-full w-full bg-white/5 text-zinc-200 text-xs"
                      />
                    </div>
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
