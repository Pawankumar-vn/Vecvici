"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Flame,
  Award,
  ArrowLeft,
  Lock,
  Globe,
  Loader2,
  Copy,
  Check,
  Timer,
  Trash2,
  LogOut,
  UserMinus,
  Crown,
} from "lucide-react";
import Link from "next/link";
import RankBadge from "@/components/RankBadge";
import InfoButton from "@/components/InfoButton";

type GroupDetails = {
  id: string;
  name: string;
  isPrivate: boolean;
  inviteCode: string;
  createdAt: string;
  createdById: string;
};

type GroupMember = {
  id: string;
  username: string;
  isFocusing: boolean;
  focusingStartedAt: string | null;
  level: number;
  monthlyHours: number;
  currentStreak: number;
  isCurrentUser: boolean;
  rank: number;
};

interface GroupDetailClientProps {
  groupId: string;
}

export default function GroupDetailClient({ groupId }: GroupDetailClientProps) {
  const router = useRouter();

  const [group, setGroup] = useState<GroupDetails | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [live, setLive] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [kickingMemberId, setKickingMemberId] = useState<string | null>(null);

  const currentUserMember = members.find((m) => m.isCurrentUser);
  const isCreator = !!(group && currentUserMember && group.createdById === currentUserMember.id);
  const groupAdmin = members.find((m) => m.id === group?.createdById);

  // Time ticker to update live focus time indicators
  const [, setTicker] = useState(0);

  const fetchGroupDetails = useCallback(async () => {
    try {
      const res = await fetch(`/api/groups/${groupId}`);
      if (!res.ok) {
        if (res.status === 403 || res.status === 404) {
          router.push("/groups");
          return;
        }
        throw new Error("Failed to fetch group details");
      }
      const data = await res.json();
      setGroup(data.group);
      setMembers(data.members || []);
      setLive(data.live || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [groupId, router]);

  useEffect(() => {
    fetchGroupDetails();

    // Poll data every 10 seconds for real-time focus statuses
    const interval = setInterval(fetchGroupDetails, 10000);
    return () => clearInterval(interval);
  }, [fetchGroupDetails]);

  // Update time ticks every second to animate live timers
  useEffect(() => {
    const timer = setInterval(() => {
      setTicker((t) => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyCode = () => {
    if (!group) return;
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm("Are you absolutely sure you want to delete this group? This action cannot be undone.")) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/groups/${groupId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete group");
      router.push("/groups");
    } catch (err) {
      console.error(err);
      alert("Failed to delete group. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm("Are you sure you want to leave this group?")) return;
    setIsLeaving(true);
    try {
      const res = await fetch(`/api/groups/${groupId}/leave`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to leave group");
      router.push("/groups");
    } catch (err) {
      console.error(err);
      alert("Failed to leave group. Please try again.");
    } finally {
      setIsLeaving(false);
    }
  };

  const handleKickMember = async (targetUserId: string, username: string) => {
    if (!window.confirm(`Are you sure you want to remove ${username} from this group?`)) return;
    setKickingMemberId(targetUserId);
    try {
      const res = await fetch(`/api/groups/${groupId}/kick`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId }),
      });
      if (!res.ok) throw new Error("Failed to kick member");
      setMembers((prev) => prev.filter((m) => m.id !== targetUserId));
      setLive((prev) => prev.filter((m) => m.id !== targetUserId));
    } catch (err) {
      console.error(err);
      alert("Failed to kick member. Please try again.");
    } finally {
      setKickingMemberId(null);
    }
  };

  const getElapsedTime = (startedAtStr: string | null) => {
    if (!startedAtStr) return "0s";
    const startedAt = new Date(startedAtStr);
    const diffMs = Date.now() - startedAt.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    if (diffSec < 0) return "0s";
    const m = Math.floor(diffSec / 60);
    const s = diffSec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-accent animate-spin" />
        <span className="text-xs text-muted-foreground">Loading workspace...</span>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 bg-background">
        <span className="text-sm text-red-400 font-bold">Workspace not found.</span>
        <Link
          href="/groups"
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-card border border-border rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-zinc-400" />
          <span>Back to Directory</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="relative flex-grow pt-12 pb-16 select-none">
      {/* Ambient Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-8 animate-slide-up">
        {/* Navigation / Header */}
        <div className="space-y-4 border-b border-border/80 pb-6">
          <div>
            <Link
              href="/groups"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-card/40 backdrop-blur-md border border-border rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-zinc-400" />
              <span>Back to Directory</span>
            </Link>
          </div>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
                {group.isPrivate ? (
                  <Lock className="h-5.5 w-5.5 text-accent" />
                ) : (
                  <Globe className="h-5.5 w-5.5 text-accent" />
                )}
                <span>{group.name}</span>
                <InfoButton type="groups" />
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 flex-wrap">
                <span>{group.isPrivate ? "Private Study Group" : "Public Study Group"}</span>
                <span>•</span>
                <span>Created by</span>
                <span className="text-zinc-300 font-extrabold flex items-center gap-0.5">
                  <Crown className="h-3 w-3 text-amber-400 shrink-0" />
                  {groupAdmin ? (groupAdmin.isCurrentUser ? "You" : groupAdmin.username) : "Admin"}
                </span>
                <span>•</span>
                <span>{new Date(group.createdAt).toLocaleDateString()}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Invite Code Clipboard (Visible for all members) */}
              <div className="flex items-center gap-2 bg-[#161619] border border-border px-3.5 py-2.5 rounded-xl shadow-sm">
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mr-1">
                  Invite Code
                </span>
                <span className="text-xs font-mono font-extrabold text-foreground bg-zinc-900 border border-border px-2.5 py-1 rounded">
                  {group.inviteCode}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="p-1.5 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  title="Copy Invite Code"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>

              {/* Leave or Delete button */}
              {isCreator ? (
                <button
                  onClick={handleDeleteGroup}
                  disabled={isDeleting}
                  className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500 hover:text-neutral-950 text-red-400 font-bold transition-all duration-200 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  <span>Delete Group</span>
                </button>
              ) : (
                <button
                  onClick={handleLeaveGroup}
                  disabled={isLeaving}
                  className="px-4 py-2.5 bg-[#161619] border border-border hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-400 text-zinc-400 font-bold transition-all duration-200 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLeaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span>Leave Group</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel: Member Ranking Table (col-span-8) */}
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-2">
              <Award className="h-4.5 w-4.5 text-accent" />
              <span>Workspace Rankings</span>
            </h2>

            <div className="premium-card overflow-hidden bg-[#161619]/40 border-border/80">
              <div className="divide-y divide-border/60">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className={`flex items-center justify-between p-4 px-6 transition-all ${
                      member.isCurrentUser
                        ? "bg-accent/[0.03] border-l-2 border-l-accent"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Rank badge */}
                      <span className="font-extrabold text-xs text-zinc-500 w-5 shrink-0 text-center">
                        #{member.rank}
                      </span>

                      {/* Rank Badge Visual */}
                      <RankBadge
                        monthlyHours={member.monthlyHours}
                        size="w-8 h-8"
                      />

                      {/* Avatar placeholder / User details */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold text-foreground truncate max-w-[120px]">
                            {member.username}
                          </span>
                          {member.id === group.createdById && (
                            <span className="flex items-center gap-0.5 text-[8px] font-black bg-amber-500/10 border border-amber-500/30 text-amber-400 px-1 py-0.5 rounded uppercase tracking-widest shadow-sm">
                              <Crown className="h-2 w-2 shrink-0 text-amber-400" />
                              <span>Admin</span>
                            </span>
                          )}
                          {member.isCurrentUser && (
                            <span className="text-[8px] font-black bg-accent/20 border border-accent/30 text-accent px-1.5 py-0.5 rounded uppercase tracking-widest">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-1.5 text-[9px] text-zinc-500 font-bold uppercase tracking-wider">
                          <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-400">
                            Level {member.level}
                          </span>
                          <span className="flex items-center gap-0.5 text-orange-400">
                            <Flame className="h-3 w-3" />
                            <span>{member.currentStreak} day streak</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats details / Kick option */}
                    <div className="flex items-center gap-3.5 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
                        <Clock className="h-3.5 w-3.5 text-accent" />
                        <span className="text-foreground text-sm font-black">
                          {member.monthlyHours}
                        </span>
                        <span className="text-[10px] text-zinc-500">hours</span>
                      </div>
                      
                      {isCreator && !member.isCurrentUser && (
                        <button
                          onClick={() => handleKickMember(member.id, member.username)}
                          disabled={kickingMemberId === member.id}
                          className="p-1.5 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/20 text-red-400 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          title={`Kick ${member.username}`}
                        >
                          {kickingMemberId === member.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserMinus className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right panel: Live Focusing Members (col-span-4) */}
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-xs font-bold text-zinc-300 uppercase tracking-widest flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent animate-ping" />
              <span>Live Focusing ({live.length})</span>
            </h2>

            <div className="premium-card p-6 bg-card border-border/80 flex flex-col gap-4">
              {live.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Timer className="h-8 w-8 mx-auto text-zinc-600 mb-2" />
                  <p className="text-xs">No one is focusing right now.</p>
                  <p className="text-[10px] text-zinc-500 mt-1">Start your timer to inspire your friends!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {live.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-3.5 rounded-lg bg-[#111113] border border-border group hover:border-accent/30 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative">
                          <div className="w-1.5 h-1.5 rounded-full bg-accent absolute -top-0.5 -right-0.5" />
                          <div className="w-7 h-7 rounded-md bg-zinc-800 border border-border flex items-center justify-center font-bold text-zinc-300 text-xs">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold text-foreground block truncate">
                            {user.username}
                          </span>
                          <span className="text-[9px] text-accent font-semibold flex items-center gap-0.5">
                            Active Session
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-[10px] font-black text-zinc-300 bg-accent/10 border border-accent/20 px-2 py-0.5 rounded tabular-nums">
                          {getElapsedTime(user.focusingStartedAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Link
                href="/timer"
                className="btn-primary w-full py-2.5 text-xs font-bold rounded-xl flex items-center justify-center gap-2 mt-2"
              >
                <span>Enter Timer Workspace</span>
                <Clock className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
