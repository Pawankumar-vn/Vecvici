import React from "react";

// Clipping paths for rank layouts
export const clipHexagon = "polygon(50% 0%, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)";
export const clipCrest =
  "polygon(18% 2%, 34% 14%, 50% 2%, 66% 14%, 82% 2%, 100% 24%, 84% 36%, 100% 56%, 80% 50%, 90% 80%, 50% 100%, 10% 80%, 20% 50%, 0% 56%, 16% 36%, 0% 24%)";

// SVG icon elements
export const Star = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor">
    <path d="M12 1.5l3.09 6.95 7.41.78-5.6 5.16 1.6 7.31L12 17.9l-6.5 3.8 1.6-7.31L1.5 9.23l7.41-.78L12 1.5z" />
  </svg>
);

export const Wings = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 60" className={className} fill="currentColor">
    <path d="M60 30 C50 18 28 12 4 16 C22 26 34 34 44 42 L60 36 L76 42 C86 34 98 26 116 16 C92 12 70 18 60 30Z" />
  </svg>
);

export const Bird = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 100" className={className} fill="currentColor">
    <path d="M60 14 C62 24 66 30 72 33 C84 22 96 16 112 12 C104 26 94 36 82 42 C90 46 96 52 100 60 C86 56 76 56 68 60 L74 92 L60 70 L46 92 L52 60 C44 56 34 56 20 60 C24 52 30 46 38 42 C26 36 16 26 8 12 C24 16 36 22 48 33 C54 30 58 24 60 14Z" />
  </svg>
);

export const TridentFlame = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 120 110" className={className} fill="currentColor">
    <path d="M60 4 C66 22 70 34 78 42 C74 44 68 44 64 40 L66 78 L60 70 L54 78 L56 40 C52 44 46 44 42 42 C50 34 54 22 60 4Z" />
    <path d="M30 30 C36 42 40 50 46 56 L36 96 L24 60 C20 54 18 46 18 38 C22 42 26 40 30 30Z" />
    <path d="M90 30 C84 42 80 50 74 56 L84 96 L96 60 C100 54 102 46 102 38 C98 42 94 40 90 30Z" />
  </svg>
);

export const Crown = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 130 90" className={className} fill="currentColor">
    <path d="M14 78 L4 24 L30 42 L40 16 L65 0 L90 16 L100 42 L126 24 L116 78 Z" />
  </svg>
);

export function BadgeShell({
  size,
  clip,
  outerBorder,
  faceGradient,
  glow,
  innerShadow = "none",
  children,
}: {
  size: string;
  clip: string;
  outerBorder: string;
  faceGradient: string;
  glow: string;
  innerShadow?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`${size} relative shrink-0`} style={{ filter: `drop-shadow(${glow})` }}>
      <div className="absolute inset-0" style={{ clipPath: clip, background: outerBorder }} />
      <div
        className="absolute inset-[5%] flex items-center justify-center"
        style={{ clipPath: clip, background: faceGradient, boxShadow: innerShadow }}
      >
        <div
          className="absolute inset-0"
          style={{
            clipPath: clip,
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 28%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.6) 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-50"
          style={{
            clipPath: clip,
            background: "linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 35%)",
          }}
        />
        <div className="relative z-10 w-full h-full flex items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}

export function getRankInfo(monthlyHours: number) {
  const isGM = monthlyHours >= 200;
  if (isGM) {
    return {
      name: "GRANDMASTER",
      outerBorder: "linear-gradient(160deg,#fff5c2,#e0b840 25%,#996b00 70%,#3a2400)",
      faceGradient: "linear-gradient(160deg,#593e06 0%,#3b2600 35%,#211400 70%,#0f0800 100%)",
      glow: "0 0 8px rgba(255,200,50,0.8), 0 0 15px rgba(230,140,20,0.4)",
      innerShadow: "inset 0 0 6px rgba(255, 215, 0, 0.25)",
      clip: clipCrest,
      textColor: "text-[#ffd700]",
      nextRank: null,
      hoursNeeded: 0,
      renderIcon: () => (
        <div className="relative w-[70%] h-[70%] flex items-center justify-center z-10">
          <Wings className="absolute w-[95%] h-[95%] text-[#d4af37] drop-shadow-[0_0_3px_rgba(255,215,0,0.5)] opacity-80 -mt-1" />
          <Crown className="absolute w-[80%] h-[80%] text-[#ffdd73] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] mt-1" />
          <Star className="relative w-[28%] h-[28%] text-white drop-shadow-[0_0_4px_rgba(255,255,255,1)] -mt-[25%]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 180) {
    return {
      name: "MASTER",
      outerBorder: "linear-gradient(160deg,#caa040,#2e1500)",
      faceGradient: "linear-gradient(160deg,#2a1808 0%,#1a0f06 35%,#0f0903 70%,#070402 100%)",
      glow: "0 0 6px rgba(220,150,30,0.5)",
      clip: clipCrest,
      textColor: "text-[#caa040]",
      nextRank: "Grandmaster",
      hoursNeeded: Math.max(0, parseFloat((200 - monthlyHours).toFixed(1))),
      renderIcon: () => (
        <div className="relative w-[55%] h-[55%] flex items-center justify-center z-10">
          <TridentFlame className="absolute w-full h-full text-[#d9aa55] drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]" />
          <Star className="relative w-[18%] h-[18%] text-[#ffe6a0] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] -mt-[6%]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 120) {
    return {
      name: "HEROIC",
      outerBorder: "linear-gradient(160deg,#c4503a,#3a0a05)",
      faceGradient: "linear-gradient(160deg,#7a2317 0%,#54170e 35%,#2e0c07 70%,#140402 100%)",
      glow: "0 0 5px rgba(180,50,25,0.5)",
      clip: clipCrest,
      textColor: "text-[#c4503a]",
      nextRank: "Master",
      hoursNeeded: 180 - monthlyHours,
      renderIcon: () => (
        <div className="relative w-[55%] h-[55%] flex items-center justify-center">
          <Bird className="absolute w-full h-full text-[#f0a48f] drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" />
          <Star className="relative w-[20%] h-[20%] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] mt-[2%]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 80) {
    return {
      name: "DIAMOND",
      outerBorder: "linear-gradient(160deg,#a06fe0,#2a0e4d)",
      faceGradient: "linear-gradient(160deg,#5b2c93 0%,#3c1a66 35%,#220e3d 70%,#100620 100%)",
      glow: "0 0 5px rgba(140,70,220,0.55)",
      clip: clipCrest,
      textColor: "text-[#a06fe0]",
      nextRank: "Heroic",
      hoursNeeded: 120 - monthlyHours,
      renderIcon: () => (
        <div className="relative w-[55%] h-[55%] flex items-center justify-center">
          <Wings className="absolute w-full h-full text-[#d9bfff] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
          <Star className="relative w-[34%] h-[34%] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)] mt-[8%]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 50) {
    return {
      name: "PLATINUM",
      outerBorder: "linear-gradient(155deg,#9fc4dd,#16242e)",
      faceGradient: "linear-gradient(155deg,#3c5d72 0%,#2a4150 40%,#1a2933 70%,#0c1418 100%)",
      glow: "0 0 4px rgba(120,180,220,0.45)",
      clip: clipHexagon,
      textColor: "text-[#7fa8c0]",
      nextRank: "Diamond",
      hoursNeeded: 80 - monthlyHours,
      renderIcon: () => (
        <div className="grid grid-cols-2 gap-[5%] w-[55%] h-[55%] place-items-center">
          <Star className="w-[80%] h-[80%] text-[#bfe0f2] drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]" />
          <Star className="w-[80%] h-[80%] text-[#bfe0f2] drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]" />
          <Star className="w-[80%] h-[80%] text-[#bfe0f2] drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]" />
          <Star className="w-[80%] h-[80%] text-[#bfe0f2] drop-shadow-[0_1px_1px_rgba(0,0,0,0.55)]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 25) {
    return {
      name: "GOLD",
      outerBorder: "linear-gradient(155deg,#caa130,#3d2c05)",
      faceGradient: "linear-gradient(155deg,#8a661a 0%,#5c4310 40%,#392a0a 70%,#1c1404 100%)",
      glow: "0 0 4px rgba(200,160,40,0.5)",
      clip: clipHexagon,
      textColor: "text-[#caa130]",
      nextRank: "Platinum",
      hoursNeeded: 50 - monthlyHours,
      renderIcon: () => (
        <div className="flex gap-[4%] items-center justify-center w-full h-full">
          <Star className="w-[22%] h-[22%] text-[#ffd966] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
          <Star className="w-[22%] h-[22%] text-[#ffd966] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
          <Star className="w-[22%] h-[22%] text-[#ffd966] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
        </div>
      ),
    };
  }

  if (monthlyHours >= 10) {
    return {
      name: "SILVER",
      outerBorder: "linear-gradient(155deg,#9aa3ad,#23272c)",
      faceGradient: "linear-gradient(155deg,#5a626b 0%,#3c4248 40%,#24282c 70%,#121416 100%)",
      glow: "0 0 3px rgba(140,150,160,0.45)",
      clip: clipHexagon,
      textColor: "text-zinc-400",
      nextRank: "Gold",
      hoursNeeded: 25 - monthlyHours,
      renderIcon: () => (
        <div className="flex gap-[6%] items-center justify-center w-full h-full">
          <Star className="w-[22%] h-[22%] text-[#dfe3e8] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
          <Star className="w-[22%] h-[22%] text-[#dfe3e8] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]" />
        </div>
      ),
    };
  }

  return {
    name: "BRONZE",
    outerBorder: "linear-gradient(155deg,#7a4222,#2b1408)",
    faceGradient: "linear-gradient(155deg,#5c331a 0%,#3e2110 40%,#27130a 70%,#150a04 100%)",
    glow: "0 0 3px rgba(120,60,25,0.5)",
    clip: clipHexagon,
    textColor: "text-[#a87650]",
    nextRank: "Silver",
    hoursNeeded: 10 - monthlyHours,
    renderIcon: () => (
      <Star className="w-[28%] h-[28%] text-[#e8a468] drop-shadow-[0_1px_1px_rgba(0,0,0,0.7)]" />
    ),
  };
}

export default function RankBadge({
  monthlyHours,
  size = "w-10 h-10",
  showLabel = false,
}: {
  monthlyHours: number;
  size?: string;
  showLabel?: boolean;
}) {
  const rank = getRankInfo(monthlyHours);
  return (
    <div className="flex flex-col items-center gap-1 shrink-0 select-none">
      <BadgeShell
        size={size}
        clip={rank.clip}
        outerBorder={rank.outerBorder}
        faceGradient={rank.faceGradient}
        glow={rank.glow}
        innerShadow={"innerShadow" in rank ? rank.innerShadow : undefined}
      >
        {rank.renderIcon()}
      </BadgeShell>
      {showLabel && (
        <span className={`text-[9px] font-extrabold tracking-wider ${rank.textColor} text-center uppercase`}>
          {rank.name}
        </span>
      )}
    </div>
  );
}

export function calculateLevel(lifetimeHours: number) {
  const level = Math.min(100, Math.floor(Math.sqrt(lifetimeHours / 2)) + 1);
  const currentLevelStartHours = Math.pow(level - 1, 2) * 2;
  const nextLevelStartHours = Math.pow(level, 2) * 2;
  
  let progressPercentage = 0;
  if (level >= 100) {
    progressPercentage = 100;
  } else {
    const range = nextLevelStartHours - currentLevelStartHours;
    const progress = lifetimeHours - currentLevelStartHours;
    progressPercentage = Math.min(100, Math.max(0, (progress / range) * 100));
  }

  return {
    level,
    progressPercentage,
    nextLevelStartHours,
  };
}
