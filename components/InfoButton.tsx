"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  Info, 
  X, 
  Shield, 
  Award, 
  Timer, 
  Users, 
  Trophy 
} from "lucide-react";

export type InfoType = "level" | "rank" | "timer" | "groups" | "leaderboard";

interface InfoButtonProps {
  type: InfoType;
  className?: string;
}

interface HighlightItem {
  title: string;
  desc: string;
}

const INFO_CONTENT: Record<
  InfoType,
  {
    title: string;
    icon: React.ReactNode;
    subtitle: string;
    description: string;
    highlights: HighlightItem[];
    colorClass: string;
    bulletColorClass: string;
    glowClass: string;
  }
> = {
  level: {
    title: "Lifetime Level System",
    icon: <Shield className="w-6 h-6 text-amber-400" />,
    subtitle: "Your permanent proof of dedication and long-term focus",
    description: "Level is a permanent progression metric that represents your total cumulative focus hours logged on the platform since day one. As you accumulate focused hours over weeks, months, and years, your level advances automatically.",
    highlights: [
      {
        title: "Lifetime Tracking",
        desc: "Tracks every focus session logged since you created your account."
      },
      {
        title: "Automatic Progression",
        desc: "You earn experience points (XP) dynamically based on active focus seconds."
      },
      {
        title: "Scaling Milestones",
        desc: "Higher levels require progressively more hours, representing true deep work mastery."
      }
    ],
    colorClass: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    bulletColorClass: "bg-amber-400",
    glowClass: "shadow-amber-500/10 border-amber-500/30",
  },
  rank: {
    title: "Dynamic Monthly Rank",
    icon: <Award className="w-6 h-6 text-emerald-400" />,
    subtitle: "A dynamic tier system that resets at the start of every month",
    description: "Rank is a tier-based milestone indicator (Bronze, Silver, Gold, Platinum, Diamond, Apex) based entirely on your focus hours in the current calendar month. Resets keep the challenge fresh and engaging.",
    highlights: [
      {
        title: "Monthly Reset",
        desc: "Ranks reset to Bronze at 00:00 on the 1st of every month to maintain a fair starting ground."
      },
      {
        title: "Tier Thresholds",
        desc: "Advance from Bronze to Silver, Gold, and higher ranks by hitting specific monthly focus hour benchmarks."
      },
      {
        title: "Real-Time Upgrades",
        desc: "Your rank and profile details update immediately after focus sessions are saved."
      }
    ],
    colorClass: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    bulletColorClass: "bg-emerald-400",
    glowClass: "shadow-emerald-500/10 border-emerald-500/30",
  },
  timer: {
    title: "Focus Timer Guide",
    icon: <Timer className="w-6 h-6 text-teal-400" />,
    subtitle: "Simple and effective interval tracking for your work sessions",
    description: "The Focus Timer helps you maintain concentration during work or study sessions. Track your time, attach category labels, and build daily focus momentum.",
    highlights: [
      {
        title: "Track Work Sessions",
        desc: "Set your desired duration, click play to begin, and log completed sessions to record your hours."
      },
      {
        title: "Category Labels",
        desc: "Organize your time by creating custom labels (e.g. Coding, Reading, Study) to tag your sessions."
      },
      {
        title: "Daily Goal Progress",
        desc: "Set a daily target (1-12 hours). Your completed sessions automatically count toward your daily progress."
      }
    ],
    colorClass: "text-teal-400 border-teal-500/20 bg-teal-500/5",
    bulletColorClass: "bg-teal-400",
    glowClass: "shadow-teal-500/10 border-teal-500/30",
  },
  groups: {
    title: "Focus Groups Guide",
    icon: <Users className="w-6 h-6 text-sky-400" />,
    subtitle: "Collaborate and stay accountable with study partners",
    description: "Focus Groups allow you to join or create rooms with friends and study partners. Track group leaderboards and see who is focusing in real time.",
    highlights: [
      {
        title: "Group Limits (Max 5)",
        desc: "Each user can create up to 2 groups and join up to 3 public groups (maximum 5 total)."
      },
      {
        title: "Public & Private Rooms",
        desc: "Discover and join open public groups, or create a private room that requires an 8-character invite code."
      },
      {
        title: "Live Activity & Standings",
        desc: "See live badges when members are running their timer, and view member rankings for the current month."
      }
    ],
    colorClass: "text-sky-400 border-sky-500/20 bg-sky-500/5",
    bulletColorClass: "bg-sky-400",
    glowClass: "shadow-sky-500/10 border-sky-500/30",
  },
  leaderboard: {
    title: "Monthly Leaderboard Guide",
    icon: <Trophy className="w-6 h-6 text-amber-500" />,
    subtitle: "Global rankings based on total focus hours logged this month",
    description: "The Leaderboard ranks all members of the community based on total focused hours accumulated during the current calendar month.",
    highlights: [
      {
        title: "Monthly Reset",
        desc: "Rankings reset at 00:00 on the 1st of every month so everyone starts fresh each month."
      },
      {
        title: "Automatic Ranking",
        desc: "Every focus session you log on the timer is added directly to your monthly leaderboard total."
      },
      {
        title: "Top Performers Podium",
        desc: "The top 3 users of the month earn a spot on the community podium."
      }
    ],
    colorClass: "text-amber-500 border-amber-500/20 bg-amber-500/5",
    bulletColorClass: "bg-amber-500",
    glowClass: "shadow-amber-500/10 border-amber-500/30",
  },
};

export default function InfoButton({ type, className = "" }: InfoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const content = INFO_CONTENT[type];

  // Securely handle client-side mounting for Next.js SSR
  useEffect(() => {
    setMounted(true);
  }, []);

  // Close modal when hitting escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Lock scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(true);
  };

  const handleClose = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsOpen(false);
  };

  const triggerButton = (
    <button
      onClick={handleOpen}
      type="button"
      className={`inline-flex items-center justify-center p-1 rounded-full text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/30 transition-all duration-200 cursor-pointer shrink-0 outline-none focus-visible:ring-1 focus-visible:ring-zinc-700/60 ${className}`}
      title={`Learn about ${content.title}`}
    >
      <Info className="w-3.5 h-3.5" />
    </button>
  );

  // Return trigger only for initial server rendering phase
  if (!mounted) {
    return triggerButton;
  }

  // Render Portal Modal to document.body, avoiding stacking contexts
  return (
    <>
      {triggerButton}

      {isOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/30 backdrop-blur-[3px] animate-fade-in">
          {/* Close modal on backdrop overlay click */}
          <div
            className="absolute inset-0 cursor-default"
            onClick={() => handleClose()}
          />

          {/* Card Container Modal */}
          <div
            className={`relative z-10 w-full max-w-2xl premium-card bg-[#101012] border border-white/[0.08] p-8 sm:p-10 md:p-12 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col gap-8 animate-slide-up ${content.glowClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => handleClose()}
              className="absolute top-6 right-6 text-zinc-400 hover:text-white hover:scale-105 transition-all p-2 cursor-pointer rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.08] hover:border-white/[0.15]"
              aria-label="Close details"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Header Area */}
            <div className="flex gap-5 items-start pr-12">
              <div className={`p-4 rounded-2xl border ${content.colorClass} shrink-0 shadow-lg`}>
                {content.icon}
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-100 tracking-tight leading-tight">
                  {content.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 font-medium leading-relaxed mt-1">
                  {content.subtitle}
                </p>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col gap-6 border-t border-zinc-800/60 pt-6">
              {/* Summary Paragraph */}
              <p className="text-sm text-zinc-300 leading-relaxed font-normal">
                {content.description}
              </p>

              {/* Highlights Points List */}
              <div className="grid grid-cols-1 gap-4 mt-2">
                {content.highlights.map((item, idx) => (
                  <div key={idx} className="group/item flex gap-4.5 p-4.5 rounded-2xl border border-white/[0.02] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.07] transition-all duration-300 shadow-sm">
                    <div className={`w-8 h-8 rounded-xl ${content.colorClass} border flex items-center justify-center font-bold text-xs shrink-0 transition-transform duration-300 group-hover/item:scale-105 shadow-sm`}>
                      {idx + 1}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 justify-center">
                      <span className="text-sm font-bold text-zinc-200 group-hover/item:text-white transition-colors">
                        {item.title}
                      </span>
                      <span className="text-xs sm:text-[13px] text-zinc-400 leading-relaxed font-normal">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer System Name (clean and minimal) */}
            <div className="text-[10px] text-zinc-500 font-medium mt-2 border-t border-zinc-900 pt-4 flex justify-between items-center">
              <span>Vecvici Cognitive System &bull; Product Guide</span>
              <span className="text-[9px] uppercase tracking-wider text-zinc-600 font-bold">Workspace Utility</span>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
