"use client";

import React, { useState, useEffect } from "react";
import { Users, Plus, ArrowRight, ShieldCheck, Lock, Globe, Loader2, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InfoButton from "@/components/InfoButton";

type Group = {
  id: string;
  name: string;
  isPrivate: boolean;
  inviteCode: string;
  createdById: string;
  membersCount: number;
  sessionsCount: number;
  isLive: boolean;
  isMember: boolean;
};

export default function GroupsPage() {
  const router = useRouter();
  const [joinedGroups, setJoinedGroups] = useState<Group[]>([]);
  const [publicGroups, setPublicGroups] = useState<Group[]>([]);
  const [createdCount, setCreatedCount] = useState(0);
  const [joinedCount, setJoinedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Join by code state
  const [inviteCode, setInviteCode] = useState("");
  const [joiningCode, setJoiningCode] = useState(false);
  const [joinError, setJoinError] = useState("");

  // Create group state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const fetchGroups = async () => {
    try {
      const res = await fetch("/api/groups");
      if (!res.ok) throw new Error("Failed to fetch groups");
      const data = await res.json();
      setJoinedGroups(data.joined || []);
      setPublicGroups(data.publicGroups || []);
      setCreatedCount(data.createdCount || 0);
      setJoinedCount(data.joinedCount || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleJoin = async (id?: string, code?: string) => {
    if (joinedCount >= 3 && !joinedGroups.some(g => g.id === id)) {
      const msg = "Maximum limit reached. You can only join up to 3 public groups.";
      if (code) {
        setJoinError(msg);
      } else {
        alert(msg);
      }
      return;
    }

    const isCode = !!code;
    if (isCode) {
      setJoiningCode(true);
      setJoinError("");
    }
    try {
      const res = await fetch("/api/groups/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: id, inviteCode: code }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to join group");
      }
      if (isCode) {
        setInviteCode("");
      }
      await fetchGroups();
      router.push(`/groups/${data.groupId}`);
    } catch (err: any) {
      if (isCode) {
        setJoinError(err.message || "Failed to join");
      } else {
        alert(err.message || "Failed to join");
      }
    } finally {
      if (isCode) setJoiningCode(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;
    if (createdCount >= 2) {
      setCreateError("Maximum limit reached. You can only create up to 2 groups.");
      return;
    }
    setCreating(true);
    setCreateError("");
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newGroupName, isPrivate }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create group");
      }
      setNewGroupName("");
      setIsPrivate(false);
      setShowCreateModal(false);
      await fetchGroups();
      router.push(`/groups/${data.id}`);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 text-accent animate-spin" />
        <span className="text-xs text-muted-foreground">Loading groups...</span>
      </div>
    );
  }

  return (
    <div className="relative flex-grow pt-12 pb-16 select-none">
      {/* Subtle Ambient Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)] pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-8 animate-slide-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/80 pb-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-black text-foreground tracking-tight flex items-center gap-2">
              <Users className="h-6 w-6 text-accent" />
              <span>Focus Groups</span>
              <InfoButton type="groups" />
            </h1>
            <p className="text-xs text-muted-foreground">
              Establish collaborative focus channels and study rooms with your team.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            {/* Group Capacity Counter Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-[11px] font-medium text-zinc-300">
              <span className="text-zinc-400 font-bold">Limits:</span>
              <span className={`font-mono font-extrabold ${createdCount >= 2 ? "text-amber-400" : "text-emerald-400"}`}>
                {createdCount}/2 Created
              </span>
              <span className="text-zinc-600">•</span>
              <span className={`font-mono font-extrabold ${joinedCount >= 3 ? "text-amber-400" : "text-emerald-400"}`}>
                {joinedCount}/3 Joined
              </span>
            </div>

            <button
              onClick={() => setShowCreateModal(true)}
              disabled={createdCount >= 2}
              className="btn-primary px-4 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-accent/15 disabled:opacity-50 disabled:cursor-not-allowed"
              title={createdCount >= 2 ? "Maximum 2 created groups reached" : "Create a new group"}
            >
              <Plus className="h-4 w-4" />
              <span>Create Group</span>
            </button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main List Section */}
          <div className="lg:col-span-8 space-y-10">
            {/* Joined Groups */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                <span>Joined Groups</span>
                <span className="text-[10px] bg-accent/10 border border-accent/20 text-accent px-2 py-0.5 rounded-full font-extrabold leading-none">
                  {joinedGroups.length}
                </span>
              </h2>

              {joinedGroups.length === 0 ? (
                <div className="premium-card p-8 text-center bg-[#161619]/20 border-dashed border-border/80 text-muted-foreground">
                  <p className="text-xs">You are not a member of any focus groups yet.</p>
                  <p className="text-[10px] text-zinc-500 mt-1">Create one or join via code to get started!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {joinedGroups.map((group) => (
                    <Link
                      key={group.id}
                      href={`/groups/${group.id}`}
                      className="premium-card p-6 flex flex-col justify-between border-border bg-card/40 hover:bg-card/65 hover:border-accent/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 relative group overflow-hidden cursor-pointer"
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="text-xs font-extrabold text-foreground truncate max-w-[170px] flex items-center gap-1.5">
                            {group.isPrivate ? (
                              <Lock className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                            ) : (
                              <Globe className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                            )}
                            <span className="truncate">{group.name}</span>
                          </h3>
                          {group.isLive && (
                            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-accent/30 bg-accent/15 text-accent text-[8px] font-black uppercase tracking-wider">
                              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                              <span>Live</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground/90 leading-normal">
                          {group.isPrivate ? "Private Focus Group (Invite code required)" : "Public Focus Group"}
                        </p>
                      </div>

                      <div className="border-t border-border/50 pt-4 mt-5 flex justify-between items-center text-[10px] text-muted-foreground">
                        <div className="flex gap-4">
                          <div>
                            <span className="font-extrabold text-foreground block">{group.membersCount}</span>
                            <span>Members</span>
                          </div>
                          <div>
                            <span className="font-extrabold text-foreground block">{group.sessionsCount}</span>
                            <span>Sessions</span>
                          </div>
                        </div>
                        <div
                          className="h-7 w-7 rounded-lg border border-border bg-card/60 group-hover:bg-accent/10 group-hover:text-accent group-hover:border-accent/30 transition-all flex items-center justify-center"
                        >
                          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform duration-300" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Discover Public Groups */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-widest flex items-center gap-2">
                <span>Discover Public Groups</span>
                <span className="text-[10px] bg-zinc-800 border border-zinc-700 text-zinc-400 px-2 py-0.5 rounded-full font-extrabold leading-none">
                  {publicGroups.length}
                </span>
              </h2>

              {publicGroups.length === 0 ? (
                <div className="premium-card p-8 text-center bg-[#161619]/20 border-dashed border-border/80 text-muted-foreground">
                  <p className="text-xs">No other public groups available right now.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {publicGroups.map((group) => (
                    <div
                      key={group.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleJoin(group.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleJoin(group.id);
                        }
                      }}
                      className="premium-card p-6 flex flex-col justify-between border-border bg-card/40 hover:bg-card/65 hover:border-accent/40 hover:scale-[1.01] active:scale-[0.99] transition-all duration-300 relative group overflow-hidden cursor-pointer"
                    >
                      <div className="space-y-4">
                        <h3 className="text-xs font-extrabold text-foreground truncate max-w-[170px] flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                          <span className="truncate">{group.name}</span>
                        </h3>
                        <p className="text-[11px] text-muted-foreground leading-normal">
                          Public Focus Group — click anywhere to join and enter.
                        </p>
                      </div>

                      <div className="border-t border-border/50 pt-4 mt-5 flex justify-between items-center text-[10px] text-muted-foreground">
                        <div className="flex gap-4">
                          <div>
                            <span className="font-extrabold text-foreground block">{group.membersCount}</span>
                            <span>Members</span>
                          </div>
                          <div>
                            <span className="font-extrabold text-foreground block">{group.sessionsCount}</span>
                            <span>Sessions</span>
                          </div>
                        </div>
                        <div
                          className="h-7 px-3 rounded-lg border border-accent/20 bg-accent/5 text-accent group-hover:bg-accent group-hover:text-neutral-950 font-bold text-[9px] uppercase tracking-wider transition-all flex items-center justify-center"
                        >
                          Join Group
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="lg:col-span-4">
            <div className="premium-card p-6 bg-card/40 backdrop-blur-md border-border/80 flex flex-col gap-4 sticky top-6">
              <h3 className="text-xs font-bold text-zinc-200 flex items-center gap-2">
                <ShieldCheck className="w-4.5 h-4.5 text-accent" />
                <span>Join a Private Group</span>
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Enter an 8-character invite code (e.g., ABCD1234) provided by a friend to join their private focus workspace.
              </p>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Invite Code"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    className="flex-1 premium-input px-3.5 py-2.5 text-xs font-mono uppercase placeholder-zinc-600"
                    maxLength={8}
                  />
                  <button
                    onClick={() => handleJoin(undefined, inviteCode)}
                    disabled={joiningCode || inviteCode.trim().length !== 8}
                    className="btn-primary py-2.5 px-4 text-xs font-semibold shrink-0"
                  >
                    {joiningCode ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Join"}
                  </button>
                </div>
                {joinError && (
                  <p className="text-[10px] text-red-400 font-semibold">{joinError}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CREATE GROUP MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            onClick={() => !creating && setShowCreateModal(false)}
            className="absolute inset-0 bg-[#09090b]/80 backdrop-blur-sm animate-fade-in"
          />

          {/* Content */}
          <div className="relative z-10 w-full max-w-md premium-card p-6 bg-card/90 backdrop-blur-md border-border animate-slide-up shadow-2xl flex flex-col gap-5">
            <div className="flex justify-between items-center pb-2 border-b border-border/60">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-accent" />
                <span>Create Focus Group</span>
              </h3>
              <button
                disabled={creating}
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-500 hover:text-zinc-300 disabled:opacity-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Group Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Deep Workers, Study Club"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full premium-input px-3.5 py-2.5 text-xs"
                  required
                  maxLength={40}
                  disabled={creating}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Privacy Settings
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPrivate(false)}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all ${
                      !isPrivate
                        ? "bg-accent/5 border-accent/40 text-accent font-semibold"
                        : "bg-[#111113] border-border text-zinc-400 hover:border-zinc-700"
                    }`}
                    disabled={creating}
                  >
                    <Globe className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">Public</span>
                    <span className="text-[8px] opacity-70 mt-0.5">Instant Join</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPrivate(true)}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border text-center transition-all ${
                      isPrivate
                        ? "bg-accent/5 border-accent/40 text-accent font-semibold"
                        : "bg-[#111113] border-border text-zinc-400 hover:border-zinc-700"
                    }`}
                    disabled={creating}
                  >
                    <Lock className="h-4 w-4 mb-1" />
                    <span className="text-[10px] font-bold">Private</span>
                    <span className="text-[8px] opacity-70 mt-0.5">Invite Code Only</span>
                  </button>
                </div>
              </div>

              {createError && (
                <p className="text-[10px] text-red-400 font-semibold">{createError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary py-2 px-4 text-xs font-semibold"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newGroupName.trim()}
                  className="btn-primary py-2 px-4 text-xs font-semibold"
                >
                  {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

