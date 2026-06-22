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
    title: "Deep Work Focus Timer",
    icon: <Timer className="w-6 h-6 text-teal-400" />,
    subtitle: "Scientific interval training for your cognitive muscles",
    description: "The Deep Work Workspace features a focus utility designed to help you enter distraction-free flow states, structure your work blocks, and log focused intervals to your stats database.",
    highlights: [
      {
        title: "Flow Optimization",
        desc: "Customizable timer durations keep you single-tasking during peak focus blocks."
      },
      {
        title: "Category Labels",
        desc: "Create and attach custom labels to organize your focus telemetry (e.g., Study, Writing, Coding)."
      },
      {
        title: "Target Ratio Progress",
        desc: "Logs directly feed into your daily target indicators and monthly rank totals."
      }
    ],
    colorClass: "text-teal-400 border-teal-500/20 bg-teal-500/5",
    bulletColorClass: "bg-teal-400",
    glowClass: "shadow-teal-500/10 border-teal-500/30",
  },
  groups: {
    title: "Focus Groups",
    icon: <Users className="w-6 h-6 text-sky-400" />,
    subtitle: "Collaborative focus rooms to study and work together",
    description: "Groups are private or public collaborative study channels designed for peer accountability. Seeing friends focus in real-time creates a strong psychological motivator to stay focused.",
    highlights: [
      {
        title: "Real-Time Telemetry",
        desc: "View active indicators showing who is currently focusing and their elapsed session time."
      },
      {
        title: "Local Rankings",
        desc: "Compete on a group-specific leaderboard showing members sorted by monthly logged hours."
      },
      {
        title: "Access Controls",
        desc: "Create open public workspaces or locked rooms shareable only via unique invite codes."
      }
    ],
    colorClass: "text-sky-400 border-sky-500/20 bg-sky-500/5",
    bulletColorClass: "bg-sky-400",
    glowClass: "shadow-sky-500/10 border-sky-500/30",
  },
  leaderboard: {
    title: "Monthly Leaderboard",
    icon: <Trophy className="w-6 h-6 text-amber-500" />,
    subtitle: "A global focus standings list resetting every month",
    description: "The Monthly Leaderboard showcases top-performing focusers from across the platform, dynamically ranked by total monthly focus hours to highlight community dedication.",
    highlights: [
      {
        title: "Community Standings",
        desc: "Measure your daily consistency ratio against the platform's most committed users."
      },
      {
        title: "Podium Ceremony",
        desc: "The top 3 performers of the current calendar month are crowned on the golden podium."
      },
      {
        title: "Active Leaderboards",
        desc: "Resets every calendar month alongside ranks to keep competition fresh and accessible."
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
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/85 backdrop-blur-[8px] animate-fade-in">
          {/* Close modal on backdrop overlay click */}
          <div
            className="absolute inset-0 cursor-default"
            onClick={() => handleClose()}
          />

          {/* Card Container Modal */}
          <div
            className={`relative z-10 w-full max-w-xl premium-card bg-zinc-900/98 border border-zinc-800/80 p-6 sm:p-8 md:p-10 shadow-2xl flex flex-col gap-6.5 animate-slide-up ${content.glowClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => handleClose()}
              className="absolute top-5 right-5 text-zinc-500 hover:text-zinc-300 hover:scale-105 transition-all p-1.5 cursor-pointer rounded-lg hover:bg-zinc-800/40"
              aria-label="Close details"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Header Area */}
            <div className="flex gap-4 sm:gap-5 items-start pr-10">
              <div className={`p-3 rounded-2xl border ${content.colorClass} shrink-0`}>
                {content.icon}
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h3 className="text-lg font-black text-zinc-100 tracking-tight leading-none">
                  {content.title}
                </h3>
                <p className="text-xs text-zinc-400 font-medium leading-normal mt-1">
                  {content.subtitle}
                </p>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex flex-col gap-5 border-t border-zinc-800/50 pt-5">
              {/* Summary Paragraph */}
              <p className="text-xs sm:text-[13px] text-zinc-300 leading-relaxed font-medium">
                {content.description}
              </p>

              {/* Highlights Points List */}
              <div className="flex flex-col gap-4 bg-zinc-950/35 border border-zinc-850/40 p-5 rounded-2xl mt-1">
                {content.highlights.map((item, idx) => (
                  <div key={idx} className="flex gap-3.5 items-start">
                    <span className={`w-1.5 h-1.5 rounded-full mt-2 shrink-0 ${content.bulletColorClass}`} />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-xs font-bold text-zinc-200">
                        {item.title}
                      </span>
                      <span className="text-xs text-zinc-400 font-medium leading-relaxed">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer System Name (clean and minimal) */}
            <div className="text-[10px] text-zinc-500 font-medium mt-1">
              <span>Vecvici Cognitive System &bull; Product Guide</span>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
