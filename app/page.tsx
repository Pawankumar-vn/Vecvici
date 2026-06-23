import type { Metadata } from "next";
import Link from "next/link";
import PomodoroShowcase from "@/components/HeroComponent";
import { 
  EyeOff, 
  BarChart3, 
  Flame, 
  CheckCircle2, 
  Timer, 
  Users, 
  Trophy, 
  TrendingUp, 
  Sparkles, 
  DollarSign, 
  ArrowRight,
  User
} from "lucide-react";

export const metadata: Metadata = {
  title: "Vecvici - Focus Timer, Pomodoro Timer & Deep Work Tracker",
  description: "Track focus sessions, deep work hours, pomodoro cycles, productivity streaks, and study time. Built for students, developers, and professionals who want to stay focused.",
  alternates: {
    canonical: "https://vecvici.vercel.app",
  },
};

export default function HomePage() {
  return (
    <div className="w-full flex flex-col gap-24 sm:gap-32 md:gap-40 select-none pb-24">
      {/* STRUCTURED DATA JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Vecvici",
            "url": "https://vecvici.vercel.app",
            "description": "A professional workspace to track and analyse focus sessions, manage study streaks, compete on leaderboard metrics, and eliminate distractions using integrated timers.",
            "applicationCategory": "ProductivityApplication",
            "operatingSystem": "All",
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            },
            "featureList": [
              "Deep work timers with tags",
              "Passive accountability co-working groups",
              "Streak tracker & weekly focus leaderboards",
              "Detailed session analytics & heatmap tracking"
            ]
          })
        }}
      />
      
      {/* HERO SECTION (Unchanged) */}
      <div className="relative w-full flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 py-8 md:py-16">
        {/* LEFT SECTION */}
        <div className="relative z-10 flex-[1.2] flex flex-col justify-center items-start lg:max-w-3xl">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.12]">
            <span className="block">Refine your focus</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
              Measure execution
            </span>
          </h1>

          <p className="mt-6 text-base md:text-lg text-zinc-300 leading-relaxed max-w-xl">
            The professional workspace for deep work. Track focus sessions,
            analyze productivity patterns, and eliminate distractions with
            precision.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              href="/timer"
              className="px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold transition-all duration-200 rounded-xl shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 flex items-center justify-center gap-2 text-center hover:scale-[1.02] active:scale-[0.98]"
            >
              Enter Workspace
            </Link>

            <Link
              href="/dashboard"
              className="px-8 py-3.5 bg-white/[0.03] border border-white/15 hover:border-white/30 hover:bg-white/5 text-zinc-200 hover:text-white font-semibold transition-all duration-200 rounded-xl text-center hover:scale-[1.02] active:scale-[0.98]"
            >
              View Analytics
            </Link>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="relative z-10 flex-[0.8] flex items-center justify-center lg:justify-end w-full">
          <div className="w-full max-w-[520px] lg:max-w-none flex items-center justify-center">
            <PomodoroShowcase />
          </div>
        </div>
      </div>

      {/* 1. PROBLEM SECTION */}
      <section className="relative flex flex-col items-center md:items-start w-full">

        
        <div className="space-y-5 max-w-3xl text-center md:text-left z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-red-500/20 bg-red-500/5 text-[10px] font-semibold text-red-400 tracking-wider uppercase leading-none shadow-[0_0_15px_rgba(239,68,68,0.05)]">
            <span>The Obstacles</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Staying focused shouldn't feel <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-400 to-orange-400">this hard</span>
          </h2>

          <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
            Modern digital workspaces are engineered to capture your attention. We help you reclaim it.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 w-full relative z-10">
          {/* Card 1: Constant Distractions */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-red-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(239,68,68,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-red-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.1)] transition-transform duration-300 group-hover:scale-110">
                <EyeOff className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Constant Noise</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Notifications and constant alerts fragment your attention. Once interrupted, entering deep focus again can take up to 20 minutes.
              </p>
            </div>
            <span className="text-[9px] font-bold text-red-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Attention Drift</span>
          </div>

          {/* Card 2: No Clear Tracking */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-amber-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(245,158,11,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-amber-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.1)] transition-transform duration-300 group-hover:scale-110">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Blind Progress</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Working without logging makes it impossible to see where your time goes, find hidden blockers, or measure actual improvement.
              </p>
            </div>
            <span className="text-[9px] font-bold text-amber-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Invisible Effort</span>
          </div>

          {/* Card 3: Working Alone */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-orange-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(249,115,22,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-orange-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0 shadow-[0_0_15px_rgba(249,115,22,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Flame className="h-5 w-5" style={{ transform: "rotate(180deg)" }} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Isolation Fatigue</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Maintaining consistency solo is hard. Without shared momentum or passive accountability, productivity routines quickly fade.
              </p>
            </div>
            <span className="text-[9px] font-bold text-orange-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Broken Routine</span>
          </div>
        </div>
      </section>

      {/* 2. SOLUTION SECTION */}
      <section className="relative flex flex-col items-center md:items-start w-full">

        
        <div className="space-y-5 max-w-3xl text-center md:text-left z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-[10px] font-semibold text-emerald-400 tracking-wider uppercase leading-none shadow-[0_0_15px_rgba(16,185,129,0.05)]">
            <span>The Solution</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Designed for uninterrupted <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">deep execution</span>
          </h2>

          <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
            Vecvici provides the minimal, high-utility environment you need to build habits, logs, and momentum.
          </p>
        </div>

        {/* 3-Column Solution Grid replicating Obstacles styling */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 w-full relative z-10">
          
          {/* Card 1: Focus Timer */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Timer className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Deep Work Blocks</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Track your flow state using clean timers. Tag sessions by project to automatically see where your focus goes.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Time Logs</span>
          </div>

          {/* Card 2: Co-Working Groups */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Silent Presence</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Work in virtual rooms alongside peers. See live focus status updates to feel the shared drive without video calls.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Quiet Accountability</span>
          </div>

          {/* Card 3: Weekly Leaderboards */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Trophy className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Compounding Streaks</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Turn consistency into a habit. Keep streaks alive and compete on friendly weekly leaderboards to stay motivated.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">Habit Loops</span>
          </div>

        </div>
      </section>




    </div>
  );
}
