"use client";

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "@/lib/auth-client";

type Label = { id: string; name: string };
type Session = {
  id: string;
  name: string;
  duration: string;
  durationSec: number;
  completedAt?: string;
};

interface TimerContextType {
  focusTime: number;
  timeLeft: number;
  isRunning: boolean;
  labels: Label[];
  selectedLabelId: string;
  activeLabelName: string;
  labelsLoading: boolean;
  sessions: Session[];
  sessionsLoading: boolean;
  isSaving: boolean;
  completedHours: number;
  dailyGoalHours: number;
  secondsElapsed: React.MutableRefObject<number>;
  
  setSelectedLabelId: (id: string) => void;
  toggleTimer: () => void;
  resetTimer: () => void;
  adjustTime: (amount: number) => void;
  logSession: () => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  addLabel: (name: string) => Promise<void>;
  deleteLabel: (id: string) => Promise<void>;
  updateLabel: (id: string, name: string) => Promise<void>;
  setGoalHours: (h: number) => Promise<void>;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

function secToDisplay(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [focusTime, setFocusTime] = useState(25 * 60);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [labels, setLabels] = useState<Label[]>([]);
  const [selectedLabelId, setSelectedLabelId] = useState<string>("");
  const [activeLabelName, setActiveLabelName] = useState("General");
  const [labelsLoading, setLabelsLoading] = useState(true);

  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const secondsElapsed = useRef(0);

  const [dailyGoalHours, setDailyGoalHours] = useState(2);
  const [completedHours, setCompletedHours] = useState(0);

  // Sync helpers to update states and localStorage
  const handleSelectLabelId = useCallback((id: string) => {
    setSelectedLabelId(id);
    localStorage.setItem("timer_selected_label_id", id);
    const label = labels.find((l) => l.id === id);
    if (label) {
      setActiveLabelName(label.name);
      localStorage.setItem("timer_active_label_name", label.name);
    }
  }, [labels]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(focusTime);
    secondsElapsed.current = 0;
    localStorage.setItem("timer_is_running", "false");
    localStorage.setItem("timer_time_left", String(focusTime));
    localStorage.setItem("timer_seconds_elapsed", "0");
  }, [focusTime]);

  const logSession = useCallback(async () => {
    const totalSec = secondsElapsed.current;
    if (totalSec < 1) {
      resetTimer();
      return;
    }

    const labelId = selectedLabelId || null;
    const labelName = activeLabelName || "General";
    const tempId = `temp-${Date.now()}`;
    const nowIso = new Date().toISOString();

    setSessions((prev) => [
      {
        id: tempId,
        name: labelName,
        duration: secToDisplay(totalSec),
        durationSec: totalSec,
        completedAt: nowIso,
      },
      ...prev,
    ]);
    resetTimer();
    setIsSaving(true);

    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ labelId, labelName, durationSec: totalSec }),
      });
      if (!res.ok) throw new Error("Failed to save session");

      const saved = await res.json();
      setSessions((prev) =>
        prev.map((s) =>
          s.id === tempId && saved.id 
            ? { ...s, id: saved.id, completedAt: saved.completedAt || nowIso } 
            : s
        )
      );
    } catch (err) {
      console.error("Failed to save session:", err);
      setSessions((prev) => prev.filter((s) => s.id !== tempId));
    } finally {
      setIsSaving(false);
    }
  }, [selectedLabelId, activeLabelName, resetTimer]);

  const logSessionRef = useRef(logSession);
  useEffect(() => {
    logSessionRef.current = logSession;
  }, [logSession]);

  // Load state from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedIsRunning = localStorage.getItem("timer_is_running") === "true";
    const storedFocusTime = Number(localStorage.getItem("timer_focus_time") || (25 * 60));
    const storedTimeLeft = Number(localStorage.getItem("timer_time_left") || (25 * 60));
    const storedSecondsElapsed = Number(localStorage.getItem("timer_seconds_elapsed") || 0);
    const storedLabelId = localStorage.getItem("timer_selected_label_id") || "";
    const storedLabelName = localStorage.getItem("timer_active_label_name") || "General";

    setFocusTime(storedFocusTime);
    setSelectedLabelId(storedLabelId);
    setActiveLabelName(storedLabelName);

    if (storedIsRunning) {
      const storedStartTime = Number(localStorage.getItem("timer_start_time") || 0);
      if (storedStartTime > 0) {
        const elapsed = Math.floor((Date.now() - storedStartTime) / 1000);
        const totalFocusTimeLeft = Number(localStorage.getItem("timer_time_left") || storedFocusTime);
        if (elapsed >= totalFocusTimeLeft) {
          setTimeLeft(0);
          setIsRunning(false);
          secondsElapsed.current = storedSecondsElapsed + totalFocusTimeLeft;
          setTimeout(() => {
            const now = Date.now();
            const lastLoggedTime = Number(localStorage.getItem("timer_last_logged_time") || 0);
            if (now - lastLoggedTime > 3000) {
              localStorage.setItem("timer_last_logged_time", String(now));
              localStorage.setItem("timer_is_running", "false");
              localStorage.setItem("timer_time_left", "0");
              localStorage.setItem("timer_seconds_elapsed", String(storedSecondsElapsed + totalFocusTimeLeft));
              logSessionRef.current();
            } else {
              setIsRunning(false);
              setTimeLeft(storedFocusTime);
              secondsElapsed.current = 0;
              localStorage.setItem("timer_is_running", "false");
              localStorage.setItem("timer_time_left", String(storedFocusTime));
              localStorage.setItem("timer_seconds_elapsed", "0");
            }
          }, 100);
        } else {
          setTimeLeft(totalFocusTimeLeft - elapsed);
          setIsRunning(true);
          secondsElapsed.current = storedSecondsElapsed + elapsed;
        }
      } else {
        setTimeLeft(storedTimeLeft);
        setIsRunning(false);
        secondsElapsed.current = storedSecondsElapsed;
      }
    } else {
      setTimeLeft(storedTimeLeft);
      setIsRunning(false);
      secondsElapsed.current = storedSecondsElapsed;
    }
  }, []);

  // Listen for changes in localStorage from other tabs to sync timer states
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (typeof window === "undefined") return;

      if (e.key === "timer_is_running") {
        const nextRunning = e.newValue === "true";
        setIsRunning(nextRunning);
        if (!nextRunning) {
          const storedTimeLeft = Number(localStorage.getItem("timer_time_left") || focusTime);
          const storedSecondsElapsed = Number(localStorage.getItem("timer_seconds_elapsed") || 0);
          setTimeLeft(storedTimeLeft);
          secondsElapsed.current = storedSecondsElapsed;
        }
      } else if (e.key === "timer_time_left" && e.newValue !== null) {
        setTimeLeft(Number(e.newValue));
      } else if (e.key === "timer_seconds_elapsed" && e.newValue !== null) {
        secondsElapsed.current = Number(e.newValue);
      } else if (e.key === "timer_focus_time" && e.newValue !== null) {
        setFocusTime(Number(e.newValue));
        setTimeLeft(Number(e.newValue));
      } else if (e.key === "timer_selected_label_id" && e.newValue !== null) {
        setSelectedLabelId(e.newValue);
      } else if (e.key === "timer_active_label_name" && e.newValue !== null) {
        setActiveLabelName(e.newValue);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [focusTime]);

  // Fetch labels
  useEffect(() => {
    if (!session) return;
    fetch("/api/labels")
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setLabels(data);
          // If no label is selected yet, select the first one
          const storedLabelId = localStorage.getItem("timer_selected_label_id");
          if (!storedLabelId && data.length > 0) {
            setSelectedLabelId(data[0].id);
            setActiveLabelName(data[0].name);
            localStorage.setItem("timer_selected_label_id", data[0].id);
            localStorage.setItem("timer_active_label_name", data[0].name);
          }
        }
      })
      .catch((err) => console.error("Failed to fetch labels:", err))
      .finally(() => setLabelsLoading(false));
  }, [session]);

  // Fetch sessions
  useEffect(() => {
    if (!session) return;
    fetch("/api/sessions")
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          const mapped: Session[] = data.map((s) => ({
            id: s.id,
            name: s.labelName || "General",
            duration: secToDisplay(s.durationSec),
            durationSec: s.durationSec,
            completedAt: s.completedAt,
          }));
          setSessions(mapped);
        }
      })
      .catch((err) => console.error("Failed to fetch sessions:", err))
      .finally(() => setSessionsLoading(false));
  }, [session]);

  // Fetch daily target goal
  useEffect(() => {
    if (!session) return;
    fetch("/api/goal")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch goal");
        return r.json();
      })
      .then((data) => {
        if (data && typeof data.hoursPerDay === "number") {
          setDailyGoalHours(data.hoursPerDay);
        }
      })
      .catch((err) => console.error("Error fetching daily goal:", err));
  }, [session]);

  const setGoalHours = useCallback(async (h: number) => {
    setDailyGoalHours(h);
    try {
      await fetch("/api/goal", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hoursPerDay: h }),
      });
    } catch (e) {
      console.error("Failed to update goal in timer provider:", e);
    }
  }, []);

  // Calculate completed hours for today
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySessions = sessions.filter((s) => {
      if (!s.completedAt) return false;
      const completedDate = new Date(s.completedAt);
      completedDate.setHours(0, 0, 0, 0);
      return completedDate.getTime() === today.getTime();
    });

    const todayTotalSec = todaySessions.reduce((acc, s) => acc + s.durationSec, 0);
    setCompletedHours(parseFloat((todayTotalSec / 3600).toFixed(2)));
  }, [sessions]);

  // Update active label when selectedLabelId changes
  useEffect(() => {
    if (isRunning) return;
    const label = labels.find((l) => l.id === selectedLabelId);
    if (label) {
      setActiveLabelName(label.name);
      localStorage.setItem("timer_active_label_name", label.name);
    } else if (labels.length > 0) {
      setSelectedLabelId(labels[0].id);
      setActiveLabelName(labels[0].name);
      localStorage.setItem("timer_selected_label_id", labels[0].id);
      localStorage.setItem("timer_active_label_name", labels[0].name);
    }
  }, [selectedLabelId, labels, isRunning]);

  // Ticking effect using relative start time to prevent multi-tab drift
  useEffect(() => {
    if (!isRunning) return;

    const startTime = Number(localStorage.getItem("timer_start_time") || Date.now());
    const startTimeLeft = Number(localStorage.getItem("timer_time_left") || focusTime);
    const startSecondsElapsed = Number(localStorage.getItem("timer_seconds_elapsed") || 0);

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, startTimeLeft - elapsed);
      setTimeLeft(remaining);
      secondsElapsed.current = startSecondsElapsed + elapsed;

      if (remaining === 0) {
        setIsRunning(false);
        // Deduplicate completion logging across tabs using a timestamp lock
        const now = Date.now();
        const lastLoggedTime = Number(localStorage.getItem("timer_last_logged_time") || 0);

        if (now - lastLoggedTime > 3000) {
          localStorage.setItem("timer_last_logged_time", String(now));
          localStorage.setItem("timer_is_running", "false");
          localStorage.setItem("timer_time_left", "0");
          localStorage.setItem("timer_seconds_elapsed", String(startSecondsElapsed + startTimeLeft));
          logSession();
        } else {
          resetTimer();
        }
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 500);
    return () => clearInterval(timer);
  }, [isRunning, focusTime, logSession, resetTimer]);

  // Synchronize active focusing state with DB with a 500ms debounce to prevent database update spamming
  useEffect(() => {
    if (!session) return;
    const updateTimerStatus = async (focusing: boolean) => {
      try {
        await fetch("/api/timer/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFocusing: focusing }),
        });
      } catch (err) {
        console.error("Failed to update focus status:", err);
      }
    };

    const debounceTimer = setTimeout(() => {
      updateTimerStatus(isRunning);
    }, 500);

    const handleBeforeUnload = () => {
      if (isRunning) {
        fetch("/api/timer/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFocusing: false }),
          keepalive: true,
        }).catch(() => {});
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isRunning, session]);

  const toggleTimer = () => {
    setIsRunning((prev) => {
      const next = !prev;
      localStorage.setItem("timer_is_running", String(next));
      if (next) {
        localStorage.setItem("timer_start_time", String(Date.now()));
        localStorage.setItem("timer_time_left", String(timeLeft));
        localStorage.setItem("timer_seconds_elapsed", String(secondsElapsed.current));
      } else {
        const startTime = Number(localStorage.getItem("timer_start_time") || Date.now());
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const nextTimeLeft = Math.max(0, timeLeft - elapsed);
        const nextSecondsElapsed = secondsElapsed.current + elapsed;

        localStorage.setItem("timer_time_left", String(nextTimeLeft));
        localStorage.setItem("timer_seconds_elapsed", String(nextSecondsElapsed));
        setTimeLeft(nextTimeLeft);
        secondsElapsed.current = nextSecondsElapsed;
      }
      return next;
    });
  };

  const adjustTime = (amount: number) => {
    if (isRunning) return;
    const newTime = Math.max(5 * 60, focusTime + amount);
    setFocusTime(newTime);
    setTimeLeft(newTime);
    localStorage.setItem("timer_focus_time", String(newTime));
    localStorage.setItem("timer_time_left", String(newTime));
  };

  const deleteSession = async (id: string) => {
    const previous = [...sessions];
    setSessions((prev) => prev.filter((s) => s.id !== id));
    try {
      const res = await fetch(`/api/sessions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    } catch (err) {
      console.error("Failed to delete session:", err);
      setSessions(previous);
    }
  };

  const addLabel = async (name: string) => {
    if (!name.trim() || isRunning) return;
    const cleanName = name.trim();

    try {
      const res = await fetch("/api/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName }),
      });
      if (!res.ok) throw new Error("Failed to create label");
      const newLabel: Label = await res.json();
      setLabels((prev) => [...prev, newLabel]);
      setSelectedLabelId(newLabel.id);
      localStorage.setItem("timer_selected_label_id", newLabel.id);
      localStorage.setItem("timer_active_label_name", newLabel.name);
    } catch (err) {
      console.error("Failed to create label:", err);
    }
  };

  const deleteLabel = async (id: string) => {
    const filtered = labels.filter((l) => l.id !== id);
    setLabels(filtered);
    if (selectedLabelId === id) {
      const nextLabel = filtered[0];
      setSelectedLabelId(nextLabel?.id ?? "");
      setActiveLabelName(nextLabel?.name ?? "General");
      localStorage.setItem("timer_selected_label_id", nextLabel?.id ?? "");
      localStorage.setItem("timer_active_label_name", nextLabel?.name ?? "General");
    }
    try {
      await fetch(`/api/labels/${id}`, { method: "DELETE" });
    } catch (err) {
      console.error("Failed to delete label:", err);
    }
  };

  const updateLabel = async (id: string, name: string) => {
    if (!name.trim()) return;
    const cleanName = name.trim();
    setLabels((prev) => prev.map((l) => (l.id === id ? { ...l, name: cleanName } : l)));
    if (selectedLabelId === id) {
      setActiveLabelName(cleanName);
      localStorage.setItem("timer_active_label_name", cleanName);
    }
    try {
      await fetch(`/api/labels/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName }),
      });
    } catch (err) {
      console.error("Failed to update label:", err);
    }
  };

  return (
    <TimerContext.Provider
      value={{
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
        setSelectedLabelId: handleSelectLabelId,
        toggleTimer,
        resetTimer,
        adjustTime,
        logSession,
        deleteSession,
        addLabel,
        deleteLabel,
        updateLabel,
        setGoalHours,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error("useTimer must be used within a TimerProvider");
  }
  return context;
}
