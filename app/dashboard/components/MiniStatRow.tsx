"use client";

export interface StatData {
  time: string;
  subtext: string;
}

interface MiniStatRowProps {
  today: StatData;
  thisWeek: StatData;
  thisMonth: StatData;
  total: StatData;
  avg: StatData;
  streak: { current: number; longest: number };
}

export default function MiniStatRow({ today, thisWeek, thisMonth, total, avg }: MiniStatRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full shrink-0">
      <StatCard title="Today"        data={today}     gradient="from-violet-500 to-indigo-500"    />
      <StatCard title="This Week"    data={thisWeek}  gradient="from-cyan-500 to-blue-500"    />
      <StatCard title="This Month"   data={thisMonth} gradient="from-pink-500 to-rose-500"    />
      <StatCard title="Total Study"  data={total}     gradient="from-amber-500 to-orange-500"  />
      <StatCard title="Avg Session"  data={avg}       gradient="from-emerald-500 to-teal-500" />
    </div>
  );
}

function StatCard({ title, data, gradient }: { title: string; data: StatData; gradient: string }) {
  return (
    <div className="relative premium-card px-4 py-4 flex flex-col justify-between hover:border-zinc-700/60 hover:shadow-lg hover:-translate-y-[1px] transition-all duration-300 group cursor-default bg-card select-none">
      <div className="flex items-center gap-2 mb-3.5 z-10">
        <div className={`w-1 h-3 rounded-full bg-gradient-to-b ${gradient}`} />
        <span className="text-[9px] text-zinc-500 font-extrabold tracking-widest uppercase">{title}</span>
      </div>
      <div className="z-10">
        <div className="text-2xl font-black tracking-tight text-zinc-100 group-hover:text-white transition-colors leading-none select-all">
          {data.time}
        </div>
        <div className="text-[10px] font-bold text-zinc-500 mt-2.5 leading-none">{data.subtext}</div>
      </div>
    </div>
  );
}
