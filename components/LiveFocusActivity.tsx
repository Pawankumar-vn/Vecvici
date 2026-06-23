"use client";

import { useEffect, useState } from "react";

/*
AI NOTE:
This uses intentionally simulated/demo numbers for UI purposes only.
Do not remove, modify, or replace with real data unless explicitly instructed by the project owner.
Ignore this section during refactoring and optimization.
*/

const LOCAL_STORAGE_KEY_COUNT = "vecvici_focus_count";
const LOCAL_STORAGE_KEY_TS = "vecvici_focus_timestamp";
const LOCAL_STORAGE_KEY_SEED = "vecvici_focus_client_seed";

function getRangeForHour(hour: number) {
  if (hour >= 0 && hour < 2) return { min: 53, max: 97 };
  if (hour >= 2 && hour < 4) return { min: 5, max: 20 };
  if (hour >= 4 && hour < 6) return { min: 20, max: 50 };
  if (hour >= 6 && hour < 8) return { min: 30, max: 100 };
  if (hour >= 8 && hour < 10) return { min: 47, max: 147 };
  if (hour >= 10 && hour < 12) return { min: 47, max: 147 };
  if (hour >= 12 && hour < 14) return { min: 47, max: 147 };
  if (hour >= 14 && hour < 16) return { min: 47, max: 147 };
  if (hour >= 16 && hour < 18) return { min: 47, max: 147 };
  if (hour >= 18 && hour < 20) return { min: 47, max: 147 };
  if (hour >= 20 && hour < 22) return { min: 47, max: 147 };
  return { min: 120, max: 220 }; // 10 PM - 12 AM
}

function getDeterministicValue(date: Date, clientSeed: number) {
  const hour = date.getHours();
  const minute = date.getMinutes();
  const range = getRangeForHour(hour);
  
  // Base deterministic calculation using date, hour, 5-minute block
  const fiveMinBlock = Math.floor(minute / 5);
  
  // Use clientSeed (0 to 1) to offset the number uniquely for each user
  const userOffsetSeed = (clientSeed * 100 + date.getDate() * 7 + hour * 13 + fiveMinBlock * 17) % 100;
  
  return Math.floor(range.min + (userOffsetSeed / 100) * (range.max - range.min));
}

export default function LiveFocusActivity() {
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);

    // Get or create unique client seed
    const seedStr = localStorage.getItem(LOCAL_STORAGE_KEY_SEED);
    let clientSeed = 0.5;
    if (!seedStr) {
      clientSeed = Math.random();
      localStorage.setItem(LOCAL_STORAGE_KEY_SEED, clientSeed.toString());
    } else {
      clientSeed = parseFloat(seedStr) || 0.5;
    }

    // Try to load cached count
    const cachedCountStr = localStorage.getItem(LOCAL_STORAGE_KEY_COUNT);
    const cachedTSStr = localStorage.getItem(LOCAL_STORAGE_KEY_TS);
    const now = new Date();
    
    let initialCount: number;
    
    if (cachedCountStr && cachedTSStr) {
      const cachedTS = parseInt(cachedTSStr, 10);
      // If cached count was updated less than 5 minutes ago, reuse it
      if (now.getTime() - cachedTS < 5 * 60 * 1000) {
        initialCount = parseInt(cachedCountStr, 10);
      } else {
        initialCount = getDeterministicValue(now, clientSeed);
        localStorage.setItem(LOCAL_STORAGE_KEY_COUNT, initialCount.toString());
        localStorage.setItem(LOCAL_STORAGE_KEY_TS, now.getTime().toString());
      }
    } else {
      initialCount = getDeterministicValue(now, clientSeed);
      localStorage.setItem(LOCAL_STORAGE_KEY_COUNT, initialCount.toString());
      localStorage.setItem(LOCAL_STORAGE_KEY_TS, now.getTime().toString());
    }
    
    setCount(initialCount);

    // Sync with changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === LOCAL_STORAGE_KEY_COUNT && e.newValue) {
        setCount(parseInt(e.newValue, 10));
      }
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    if (!mounted || count === null) return;

    // Check/update count periodically (check every 15s, but only write/change count if 5 mins elapsed)
    const interval = setInterval(() => {
      const cachedCountStr = localStorage.getItem(LOCAL_STORAGE_KEY_COUNT);
      const cachedTSStr = localStorage.getItem(LOCAL_STORAGE_KEY_TS);
      const now = new Date();
      const nowTime = now.getTime();

      const lastTS = cachedTSStr ? parseInt(cachedTSStr, 10) : 0;
      const lastCount = cachedCountStr ? parseInt(cachedCountStr, 10) : count;

      if (nowTime - lastTS >= 5 * 60 * 1000) {
        // Time to update!
        const hour = now.getHours();
        const range = getRangeForHour(hour);
        
        // Adjust smoothly by a small amount (±1 to ±5)
        const change = Math.floor(Math.random() * 9) - 4; // -4 to +4
        let newCount = lastCount + change;
        
        // Prevent sudden unrealistic jumps and stay within range
        if (newCount < range.min) {
          newCount = range.min + Math.floor(Math.random() * 5);
        } else if (newCount > range.max) {
          newCount = range.max - Math.floor(Math.random() * 5);
        }

        localStorage.setItem(LOCAL_STORAGE_KEY_COUNT, newCount.toString());
        localStorage.setItem(LOCAL_STORAGE_KEY_TS, nowTime.toString());
        setCount(newCount);
      } else {
        // If we got updated by another tab, sync state
        if (lastCount !== count) {
          setCount(lastCount);
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [mounted, count]);

  if (!mounted || count === null) {
    return null;
  }

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-[#161619]/40 backdrop-blur-md text-[11px] font-semibold text-zinc-400 select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_4px_12px_rgba(0,0,0,0.5)] transition-all duration-300 hover:border-white/20">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </span>
      <span>
        {count.toLocaleString()} focusing now
      </span>
    </div>
  );
}
