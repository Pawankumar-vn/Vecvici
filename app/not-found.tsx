import Link from "next/link";

export default function NotFound() {
  return (
    <div className="h-full w-full flex items-center justify-center p-6 md:p-16 select-none relative overflow-hidden bg-background">
      {/* SUBTLE AMBIENT GRID */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-20 max-w-[1000px] w-full items-center">
        {/* LEFT SIDE: GLOW & NUMBER */}
        <div className="relative flex justify-center md:justify-end py-4">
          <div className="absolute inset-0 blur-[100px] bg-accent/20 rounded-full scale-125 pointer-events-none" />
          <div className="absolute inset-0 blur-[40px] bg-accent/10 rounded-full scale-110 pointer-events-none" />

          <span
            className="relative text-[9rem] sm:text-[11rem] md:text-[14rem] font-black tracking-tighter leading-none tabular-nums"
            style={{
              background:
                "linear-gradient(135deg, #ffffff 0%, #A1A1AA 50%, #2A2A2E 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
            404
          </span>
        </div>

        {/* RIGHT SIDE: PREMIUM UI & TEXT */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-7">
          {/* Unified Animated Status Pill */}
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-card border border-border backdrop-blur-md shadow-lg">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-error shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>
            </div>
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-muted-foreground">
              Vecvici — System Error
            </span>
          </div>

          {/* Message */}
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
              This route doesn't exist
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground max-w-[360px] leading-relaxed mx-auto md:mx-0">
              The page you're looking for has been moved, deleted, or never
              existed. Your sandbox data is safe.
            </p>
          </div>

          {/* Go Home Button */}
          <div className="pt-2 w-full flex justify-center md:justify-start">
            <Link
              href="/"
              className="btn-secondary px-8 py-3 text-xs font-semibold rounded-xl"
            >
              Go Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
