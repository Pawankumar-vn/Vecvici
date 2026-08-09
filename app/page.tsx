import type { Metadata } from "next";
import Link from "next/link";
import PomodoroShowcase from "@/components/HeroComponent";
import { 
  EyeOff, 
  BarChart3, 
  Flame, 
  Timer, 
  Users, 
  TrendingUp, 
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
            <span>THE PROBLEM</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Why staying focused is so <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-400 to-orange-400">difficult.</span>
          </h2>

          <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
            Distractions, a lack of progress tracking, and inconsistent routines make it hard to stay focused every day.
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
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Constant Distractions</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Notifications, messages, and social media interrupt your work. Every distraction makes it harder to get back into focus.
              </p>
            </div>
            <span className="text-[9px] font-bold text-red-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">LOST FOCUS</span>
          </div>

          {/* Card 2: No Clear Progress */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-amber-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(245,158,11,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-amber-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.1)] transition-transform duration-300 group-hover:scale-110">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">No Clear Progress</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Without tracking your work, it's hard to know where your time goes or see how much you're improving.
              </p>
            </div>
            <span className="text-[9px] font-bold text-amber-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">NO VISIBILITY</span>
          </div>

          {/* Card 3: Hard to Stay Consistent */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-orange-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(249,115,22,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-orange-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shrink-0 shadow-[0_0_15px_rgba(249,115,22,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Flame className="h-5 w-5" style={{ transform: "rotate(180deg)" }} />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Hard to Stay Consistent</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Building a routine is easy. Sticking to it every day is the real challenge without motivation and consistency.
              </p>
            </div>
            <span className="text-[9px] font-bold text-orange-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">LOST MOMENTUM</span>
          </div>
        </div>
      </section>

      {/* 2. SOLUTION SECTION */}
      <section className="relative flex flex-col items-center md:items-start w-full">

        
        <div className="space-y-5 max-w-3xl text-center md:text-left z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-[10px] font-semibold text-emerald-400 tracking-wider uppercase leading-none shadow-[0_0_15px_rgba(16,185,129,0.05)]">
            <span>THE SOLUTION</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            A better way to stay <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">focused.</span>
          </h2>

          <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
            Vecvici gives you the tools to focus, track your progress, and stay consistent in one simple workspace.
          </p>
        </div>

        {/* 3-Column Solution Grid replicating Obstacles styling */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14 w-full relative z-10">
          
          {/* Card 1: Focus Sessions */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Timer className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Focus Sessions</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Stay focused with distraction-free work sessions and track every minute you spend on your projects.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">FOCUS TIMER</span>
          </div>

          {/* Card 2: Progress Dashboard */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Progress Dashboard</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                See your study time, work sessions, streaks, and progress in one clear dashboard.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">TRACK YOUR PROGRESS</span>
          </div>

          {/* Card 3: Focus Rooms */}
          <div className="group relative rounded-2xl border border-white/5 hover:border-emerald-500/20 bg-[#161619]/10 hover:bg-[#1C1C1F]/20 backdrop-blur-md p-6 md:p-8 transition-all duration-300 flex flex-col justify-between h-full hover:-translate-y-1 hover:scale-[1.01] shadow-[0_4px_30px_rgba(0,0,0,0.5)] hover:shadow-[0_0_30px_rgba(16,185,129,0.05)]">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-emerald-500/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            <div className="space-y-5 relative z-10">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)] transition-transform duration-300 group-hover:scale-110">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-zinc-100 tracking-tight">Focus Rooms</h3>
              <p className="text-xs text-zinc-400 leading-relaxed animate-fade-in">
                Work alongside others in quiet virtual rooms and stay motivated through shared focus.
              </p>
            </div>
            <span className="text-[9px] font-bold text-emerald-500/50 uppercase tracking-widest mt-8 relative z-10 border-t border-white/5 pt-4">SHARED FOCUS</span>
          </div>

        </div>
      </section>




    </div>
  );
}
