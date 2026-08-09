/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { 
  Menu, 
  X, 
  LogOut, 
  LayoutDashboard, 
  Home, 
  Timer, 
  Users, 
  Trophy,
  Settings,
  ArrowRight
} from "lucide-react";
import RankBadge from "@/components/RankBadge";

function NavbarContent() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [rankStats, setRankStats] = useState<{ monthlyHours: number } | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (session) {
      fetch("/api/analytics")
        .then((res) => res.json())
        .then((data) => {
          if (data && typeof data.monthlyHours === "number") {
            setRankStats({
              monthlyHours: data.monthlyHours,
            });
          }
        })
        .catch((err) => console.error("Error fetching analytics in Navbar:", err));
    } else {
      setRankStats(null);
    }
  }, [session]);

  // Route change listener to close menus
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
  }, [pathname]);

  // Keyboard Escape listener to close menus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        setIsDropdownOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          setIsMobileMenuOpen(false);
          setIsDropdownOpen(false);
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  const navLinks = [
    { name: "Home", href: "/", icon: Home, protected: false },
    { name: "Timer", href: "/timer", icon: Timer, protected: true },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, protected: true },
    { name: "Groups", href: "/groups", icon: Users, protected: true },
    { name: "Leaderboard", href: "/leaderboard", icon: Trophy, protected: true },
  ];

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, isProtected: boolean) => {
    if (isProtected && !session) {
      e.preventDefault();
      router.push("/signin");
    }
  };

  return (
    <nav className="relative max-w-[1080px] mx-auto rounded-xl border border-white/10 bg-[#161619]/60 px-6 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300">
      <div className="flex h-10 items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2.5 group transition-all duration-300">
            <div className="relative flex items-center justify-center p-1.5 rounded-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 shadow-sm group-hover:border-white/20 transition-all duration-300">
              <svg viewBox="0 0 100 100" className="h-5 w-5 fill-white" fillRule="evenodd">
                {/* Outer V shape */}
                <path d="M 15 15 L 45 15 L 60 45 L 75 15 L 85 15 L 50 85 Z" />
                {/* Inner transparent cutout slot */}
                <path d="M 28.5 22 L 36.5 22 L 55 59 L 64.5 40 L 56.5 40 L 47 59 Z" />
              </svg>
            </div>
            <span className="text-sm font-black tracking-wider text-white uppercase group-hover:opacity-85 transition-opacity">
              Vecvici
            </span>
          </Link>
        </div>

        {/* Desktop Navigation Items (Grouped on the Right) */}
        <div className="hidden lg:flex items-center gap-4">
          {/* Main Links */}
          <div className="flex items-center gap-1">
            {/* Marketing/General Links */}
            {navLinks.filter(l => !l.protected).map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href, !!link.protected)}
                  className={`px-3 py-1.5 text-sm font-medium transition-all duration-150 ease-out rounded-md ${
                    active
                      ? "text-white bg-white/10"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span>{link.name}</span>
                </Link>
              );
            })}
            
            {/* Internal Divider */}
            <div className="h-4 w-px bg-white/10 mx-2" />

            {/* App Links */}
            {navLinks.filter(l => l.protected).map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href, !!link.protected)}
                  className={`px-3 py-1.5 text-sm font-medium transition-all duration-150 ease-out rounded-md ${
                    active
                      ? "text-white bg-white/10"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            {/* Vertical Separator */}
            <div className="h-4 w-px bg-white/10" />

            {/* User Profile Badge / Auth Buttons */}
            <div className="flex items-center">
              {isPending ? (
                <div className="h-8 w-8 animate-pulse rounded-full bg-card border border-border" />
              ) : session ? (
                <div className="relative">
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="relative flex items-center justify-center h-8 w-8 rounded-full border border-border bg-[#111113] hover:bg-[#202024] hover:border-accent/40 transition-all cursor-pointer overflow-hidden shrink-0 shadow-[0_2px_10px_rgba(0,0,0,0.3)]"
                  >
                    {session.user.image && !imageError ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || "User"}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-accent/10 text-accent font-black text-xs">
                        {session.user.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                      </div>
                    )}
                  </button>

                  {isDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                      <div className="absolute right-0 mt-3 w-[290px] origin-top-right rounded-2xl bg-[#1C1C1F] border border-border/80 shadow-[0_15px_50px_rgba(0,0,0,0.6)] z-20 overflow-hidden animate-fade-in text-left">
                        {/* User Profile Info Section */}
                        <div className="flex items-center justify-between gap-3 p-5 border-b border-border/60">
                          <div className="flex items-center gap-3.5 overflow-hidden">
                            <div className="h-11 w-11 rounded-full border border-border/80 overflow-hidden shrink-0 bg-[#111113]">
                              {session.user.image && !imageError ? (
                                <img
                                  src={session.user.image}
                                  alt={session.user.name || "User"}
                                  referrerPolicy="no-referrer"
                                  onError={() => setImageError(true)}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center bg-accent/10 text-accent font-black text-sm">
                                  {session.user.name ? session.user.name.charAt(0).toUpperCase() : "U"}
                                </div>
                              )}
                            </div>
                            <div className="overflow-hidden">
                              <p className="text-sm font-bold text-foreground truncate leading-tight">{session.user.name}</p>
                              {session.user.username && (
                                <p className="text-[11.5px] text-accent font-bold truncate leading-tight mt-1">@{session.user.username}</p>
                              )}
                              <p className="text-xs text-muted-foreground truncate leading-tight mt-1">{session.user.email}</p>
                            </div>
                          </div>
                          {rankStats && (
                            <RankBadge
                              monthlyHours={rankStats.monthlyHours}
                              size="w-9 h-9"
                              showLabel={true}
                            />
                          )}
                        </div>
                        
                        {/* Action Items */}
                        <div className="flex flex-col">
                          <Link
                            href="/profile"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-white/5 border-b border-border/60 transition-colors cursor-pointer"
                          >
                            <Settings className="h-4.5 w-4.5" />
                            <span>Manage account</span>
                          </Link>
                          
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <LogOut className="h-4.5 w-4.5" />
                            <span>Sign out</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <Link
                  href="/signin"
                  className="px-3.5 py-1.5 rounded-lg bg-accent text-xs font-extrabold text-neutral-950 hover:bg-[#10b981] hover:scale-[1.02] active:scale-[0.98] shadow-sm transition-all flex items-center gap-1.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="-mr-1 flex lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-card border border-transparent hover:border-border focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="mt-3 rounded-xl border border-border bg-card/95 p-3 backdrop-blur-2xl lg:hidden z-50 animate-fade-in shadow-[0_15px_30px_rgba(0,0,0,0.8)]">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    handleLinkClick(e, link.href, !!link.protected);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all duration-150 ease-out ${
                    active ? "text-white bg-white/10 border border-white/5" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}

            {/* Mobile Auth */}
            <div className="border-t border-border/40 pt-3 mt-2 flex justify-center gap-3">
              {isPending ? (
                <div className="h-8 w-24 animate-pulse rounded bg-card border border-border" />
              ) : session ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border bg-[#111113] text-xs font-semibold text-error hover:bg-error/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              ) : (
                <Link
                  href="/signin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-2 text-xs font-extrabold rounded-lg bg-accent text-neutral-950 text-center flex-1 hover:bg-[#10b981] transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

function NavbarSkeleton() {
  const navLinks = [
    { name: "Home", href: "/", icon: Home, protected: false },
    { name: "Timer", href: "/timer", icon: Timer, protected: true },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard, protected: true },
    { name: "Groups", href: "/groups", icon: Users, protected: true },
    { name: "Leaderboard", href: "/leaderboard", icon: Trophy, protected: true },
  ];

  return (
    <nav className="relative max-w-[1080px] mx-auto rounded-xl border border-white/10 bg-[#161619]/60 px-6 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.8)] backdrop-blur-md transition-all duration-300">
      <div className="flex h-10 items-center justify-between">
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2.5 group transition-all duration-300">
            <div className="relative flex items-center justify-center p-1.5 rounded-md bg-gradient-to-br from-white/10 to-white/5 border border-white/10 shadow-sm group-hover:border-white/20 transition-all duration-300">
              <svg viewBox="0 0 100 100" className="h-5 w-5 fill-white" fillRule="evenodd">
                <path d="M 15 15 L 45 15 L 60 45 L 75 15 L 85 15 L 50 85 Z" />
                <path d="M 28.5 22 L 36.5 22 L 55 59 L 64.5 40 L 56.5 40 L 47 59 Z" />
              </svg>
            </div>
            <span className="text-sm font-black tracking-wider text-white uppercase group-hover:opacity-85 transition-opacity">
              Vecvici
            </span>
          </Link>
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <div className="flex items-center gap-1">
            {navLinks.filter(l => !l.protected).map((link) => {
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className="px-3 py-1.5 text-sm font-medium transition-all duration-150 ease-out rounded-md text-zinc-400 hover:text-white hover:bg-white/5"
                >
                  <span>{link.name}</span>
                </Link>
              );
            })}
            
            <div className="h-4 w-px bg-white/10 mx-2" />

            {navLinks.filter(l => l.protected).map((link) => {
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className="px-3 py-1.5 text-sm font-medium transition-all duration-150 ease-out rounded-md text-zinc-400 hover:text-white hover:bg-white/5"
                >
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="h-8 w-16 bg-white/5 animate-pulse rounded-lg" />
        </div>
        <div className="h-8 w-8 bg-white/5 animate-pulse rounded-lg lg:hidden" />
      </div>
    </nav>
  );
}

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <NavbarSkeleton />;
  }

  return <NavbarContent />;
}
