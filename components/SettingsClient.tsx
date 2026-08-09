/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient, signOut } from "@/lib/auth-client";
import { 
  User, Settings, Trash2, Loader2, 
  CheckCircle, AlertCircle, X, ShieldAlert, RotateCcw
} from "lucide-react";
import { 
  checkUsernameAvailability, 
  deleteAccountAction,
  resetAllDataAction
} from "@/actions/profile";

interface SettingsClientProps {
  userSession: any;
  providers: string[];
  profileStats?: {
    todayHours: number;
    weekHours: number;
    monthHours: number;
    lifetimeHours: number;
    streak: {
      currentStreak: number;
      longestStreak: number;
      freezeCount: number;
      freezeUsedThisMonth: boolean;
    };
    leaderboardRank: number;
    isGrandmaster: boolean;
  };
}

export default function SettingsClient({ 
  userSession, 
}: SettingsClientProps) {
  const router = useRouter();
  const { user } = userSession;

  // Active Tab State: Profile, Reset Data, or Danger Zone (Delete Account)
  const [activeTab, setActiveTab] = useState<"profile" | "reset" | "danger">("profile");

  // Custom Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  // ----------------------------------------------------
  // Tab 1: Profile Information States & Functions
  // ----------------------------------------------------
  const [fullName, setFullName] = useState(user.name || "");
  const [username, setUsername] = useState(user.username || "");
  const [usernameStatus, setUsernameStatus] = useState<{ available?: boolean; error?: string; checking?: boolean }>({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingGoogle, setChangingGoogle] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleChangeGoogleAccount = async () => {
    if (
      !window.confirm(
        "Changing your Google account will disconnect your current Google link and redirect you to Google to select your new account. Please complete the flow to avoid losing access to your profile. Do you want to proceed?"
      )
    ) {
      return;
    }

    setChangingGoogle(true);
    try {
      // 1. Unlink the current Google account
      await authClient.unlinkAccount({
        providerId: "google",
      });

      // 2. Redirect to Google OAuth to link the new account
      await authClient.linkSocial({
        provider: "google",
        callbackURL: window.location.origin + "/profile",
      });
    } catch (err: any) {
      showToast(err.message || "Failed to initiate Google account change.", "error");
      setChangingGoogle(false);
    }
  };

  // Debounced Username availability check
  useEffect(() => {
    if (!username || username === user.username) {
      setUsernameStatus({});
      return;
    }

    setUsernameStatus({ checking: true });
    const delayDebounceFn = setTimeout(async () => {
      const res = await checkUsernameAvailability(username);
      if (res.available) {
        setUsernameStatus({ available: true });
      } else {
        setUsernameStatus({ available: false, error: res.error });
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [username, user.username]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      showToast("Full name is required", "error");
      return;
    }

    if (usernameStatus.available === false) {
      showToast(usernameStatus.error || "Username is not available", "error");
      return;
    }

    setSavingProfile(true);

    try {
      // Call Better Auth updateUser client function which handles custom additionalFields
      const { error: updateError } = await authClient.updateUser({
        name: fullName.trim(),
        username: username.trim().toLowerCase() || undefined,
      });

      if (updateError) {
        throw new Error(updateError.message || "Failed to update profile.");
      }

      showToast("Profile settings saved successfully!", "success");
      router.refresh();
    } catch (err: any) {
      showToast(err.message || "An unexpected error occurred.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  // ----------------------------------------------------
  // Tab 2: Reset All Data States & Functions
  // ----------------------------------------------------
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmedChecked, setResetConfirmedChecked] = useState(false);
  const [resettingData, setResettingData] = useState(false);

  const handleResetData = async () => {
    if (!resetConfirmedChecked) {
      showToast("Please check the confirmation box.", "error");
      return;
    }

    setResettingData(true);
    try {
      const res = await resetAllDataAction();
      if (!res.success) {
        throw new Error(res.error || "Reset failed.");
      }

      showToast("All application data successfully reset!", "success");
      setShowResetModal(false);
      setResetConfirmedChecked(false);
      
      // Refresh router and re-fetch page data immediately
      router.refresh();
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (err: any) {
      showToast(err.message || "Failed to reset application data.", "error");
    } finally {
      setResettingData(false);
    }
  };

  // ----------------------------------------------------
  // Tab 3: Account Deletion (Danger Zone)
  // ----------------------------------------------------
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmedChecked, setDeleteConfirmedChecked] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleDeleteAccount = async () => {
    if (!deleteConfirmedChecked) {
      showToast("Please check the confirmation box.", "error");
      return;
    }

    setDeletingAccount(true);
    try {
      // Run server action to delete user
      const res = await deleteAccountAction();
      if (!res.success) {
        throw new Error(res.error || "Account deletion failed.");
      }

      // Logout on the client side
      await signOut();
      
      showToast("Account successfully deleted.", "success");
      setShowDeleteModal(false);
      
      // Redirect to home page
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (err: any) {
      showToast(err.message || "Failed to delete account.", "error");
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="relative flex-grow py-10 px-4 sm:px-6 lg:px-8 bg-background">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 animate-slide-up">
          <div className={`flex items-start gap-2.5 rounded-lg border p-4 shadow-2xl text-xs font-semibold backdrop-blur-md ${
            toast.type === "success" 
              ? "border-success/30 bg-[#14261B]/90 text-success" 
              : "border-error/30 bg-[#281515]/90 text-error"
          }`}>
            {toast.type === "success" ? (
              <CheckCircle className="h-4.5 w-4.5 shrink-0 text-success" />
            ) : (
              <AlertCircle className="h-4.5 w-4.5 shrink-0 text-error" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-4xl space-y-8">
        <div className="border-b border-border pb-6">
          <h1 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-2.5">
            <Settings className="h-6 w-6 text-accent" />
            <span>Account Management</span>
          </h1>
          <p className="text-muted-foreground text-xs mt-1">
            Configure profile credentials and user parameters.
          </p>
        </div>

        {/* Settings Container (Sidebar + Content Panel) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* Navigation Sidebar */}
          <div className="md:col-span-1 flex flex-row md:flex-col overflow-x-auto gap-1 border-b md:border-b-0 border-border pb-4 md:pb-0 shrink-0">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "profile" 
                  ? "bg-accent/10 border border-accent/20 text-foreground" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
              }`}
            >
              <User className="h-4 w-4" />
              <span>Profile Info</span>
            </button>

            {/* NEW: Reset All Data Tab (Positioned between Profile Info and Delete Account) */}
            <button
              onClick={() => setActiveTab("reset")}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "reset" 
                  ? "bg-amber-500/10 border border-amber-500/20 text-amber-400" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
              }`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset All Data</span>
            </button>

            <button
              onClick={() => setActiveTab("danger")}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left whitespace-nowrap text-error hover:bg-error/5 cursor-pointer ${
                activeTab === "danger" 
                  ? "bg-error/10 border border-error/20" 
                  : "border border-transparent"
              }`}
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Account</span>
            </button>
          </div>

          {/* Active Content Panel */}
          <div className="md:col-span-3 space-y-6">
            
            {/* TAB 1: PROFILE INFO */}
            {activeTab === "profile" && (
              <div className="premium-card p-6 sm:p-8 space-y-6 animate-fade-in bg-card">
                {/* Clean Professional Profile Header */}
                <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-border/60">
                  <div className="h-16 w-16 rounded-full overflow-hidden border border-accent/20 bg-[#111113] flex items-center justify-center text-xl font-bold text-accent select-none shrink-0 shadow-md">
                    {user.image && !imageError ? (
                      <img
                        src={user.image}
                        alt={user.name || "Avatar"}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (fullName || user.name || user.email || "?").charAt(0).toUpperCase()
                    )}
                  </div>
                  <div className="text-center sm:text-left space-y-1">
                    <h3 className="text-lg font-black text-foreground tracking-tight">
                      {fullName || user.name || "Focus User"}
                    </h3>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-muted-foreground font-mono">
                      <span>@{username || user.username || "username"}</span>
                      <span className="text-zinc-600">•</span>
                      <span>{user.email}</span>
                    </div>
                  </div>
                </div>

                {/* Connected Identity Info Panel */}
                <div className="rounded-xl border border-border bg-[#0E0E10] p-5 space-y-4 text-xs">
                  {/* Row 1: Email */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border/50">
                    <div className="space-y-1">
                      <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Registered Email</span>
                      <p className="text-sm font-semibold text-foreground truncate max-w-[280px] sm:max-w-md">
                        {user.email}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-success/10 border border-success/20 text-success px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider shrink-0 w-fit">
                      <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                      <span>Verified via Google</span>
                    </div>
                  </div>

                  {/* Row 2: Auth Provider & Change Account */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div className="space-y-1">
                      <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Authentication Provider</span>
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Google OAuth</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleChangeGoogleAccount}
                      disabled={changingGoogle}
                      className="px-3.5 py-2 rounded-lg border border-border bg-[#141416] hover:bg-[#1C1C1F] hover:border-zinc-700 text-[10px] font-bold text-zinc-300 uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      {changingGoogle ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin text-zinc-400" />
                          <span>Updating...</span>
                        </>
                      ) : (
                        <span>Change Account</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Edit Form */}
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Full name input */}
                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                        Full Name / Display Name
                      </label>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-muted-foreground/60 pointer-events-none">
                          <User className="h-4 w-4" />
                        </span>
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="John Doe"
                          disabled={savingProfile}
                          className="premium-input w-full pl-10 pr-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <p className="text-[10px] text-zinc-500 font-medium mt-1">
                        This name will be displayed on the dashboard, leaderboards, and group sessions.
                      </p>
                    </div>

                    {/* Username input with availability status badge */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          Username
                        </label>
                        {usernameStatus.checking && (
                          <span className="flex items-center gap-1 text-[9px] text-muted-foreground font-semibold">
                            <Loader2 className="h-2.5 w-2.5 animate-spin" />
                            Checking...
                          </span>
                        )}
                        {!usernameStatus.checking && usernameStatus.available === true && (
                          <span className="text-[9px] text-success font-bold bg-success/10 border border-success/20 px-1.5 py-0.5 rounded">
                            Available
                          </span>
                        )}
                        {!usernameStatus.checking && usernameStatus.available === false && (
                          <span className="text-[9px] text-error font-bold bg-error/10 border border-error/20 px-1.5 py-0.5 rounded" title={usernameStatus.error}>
                            Not Available
                          </span>
                        )}
                      </div>
                      <div className="relative flex items-center">
                        <span className="absolute left-3.5 text-muted-foreground/50 font-mono text-sm pointer-events-none select-none">
                          @
                        </span>
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
                          placeholder="johndoe"
                          disabled={savingProfile}
                          className="premium-input w-full pl-9 pr-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <p className="text-[10px] text-zinc-500 font-medium mt-1">
                        Your unique profile identifier. Alphanumeric characters only, no spaces.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4 border-t border-border/40">
                    <button
                      type="submit"
                      disabled={savingProfile || (usernameStatus.available === false && username !== user.username)}
                      className="btn-primary py-2 px-5 text-xs font-bold tracking-wide"
                    >
                      {savingProfile ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Saving profile...</span>
                        </>
                      ) : (
                        <span>Save Profile Changes</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: RESET ALL DATA */}
            {activeTab === "reset" && (
              <div className="premium-card p-6 sm:p-8 border-amber-500/20 space-y-6 animate-fade-in bg-card">
                <h3 className="text-sm font-bold text-amber-400 border-b border-amber-500/20 pb-3 flex items-center gap-2">
                  <RotateCcw className="h-4.5 w-4.5" />
                  <span>Reset All Application Data</span>
                </h3>

                <div className="space-y-5">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Resetting your data completely wipes your personal workspace telemetry, focus history, session logs, analytics, streak, custom labels, and group memberships — allowing you to start completely fresh.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 block">
                        What Remains Unchanged
                      </span>
                      <ul className="space-y-1 text-zinc-300 text-[11px] list-disc list-inside">
                        <li>Your Google / Gmail Login</li>
                        <li>Vecvici Account Access & Credentials</li>
                        <li>Profile Name & Username</li>
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
                        What Will Be Wiped & Reset
                      </span>
                      <ul className="space-y-1 text-zinc-300 text-[11px] list-disc list-inside">
                        <li>Focus Sessions & Telemetry Logs</li>
                        <li>Streaks, Goals & Heatmap Stats</li>
                        <li>Custom Category Labels</li>
                        <li>Group Memberships & Created Groups</li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed">
                    <strong>Note:</strong> After resetting, your dashboard, timer, analytics, and group lists will immediately reflect a clean, fresh-user state.
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setShowResetModal(true)}
                      className="px-5 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.01] active:scale-[0.99] flex items-center gap-2"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Reset All Application Data</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DANGER ZONE */}
            {activeTab === "danger" && (
              <div className="premium-card p-6 sm:p-8 border-error/20 space-y-6 animate-fade-in">
                <h3 className="text-sm font-bold text-error border-b border-error/20 pb-3 flex items-center gap-2">
                  <ShieldAlert className="h-4.5 w-4.5" />
                  <span>Irreversible Account Deletion</span>
                </h3>

                <div className="space-y-4">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Once you delete your account, there is no going back. All of your notes, dashboard settings, active sessions, and configuration metadata will be immediately and permanently wiped from the database.
                  </p>

                  <div className="p-4 rounded-lg bg-[#281515]/10 border border-error/15 text-error text-xs leading-relaxed">
                    <strong>Warning:</strong> Deleting your account is completely irreversible. Any data associated with this profile will be permanently lost.
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="btn-danger text-xs font-semibold py-2 px-5"
                    >
                      Delete User Account
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Reset Data Confirmation Modal Overlay */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[440px] premium-card p-8 border border-amber-500/30 space-y-6 shadow-2xl relative bg-[#101012]">
            <button 
              onClick={() => {
                setShowResetModal(false);
                setResetConfirmedChecked(false);
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 shadow-sm">
                <RotateCcw className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-md font-bold text-foreground tracking-tight">Reset All Application Data?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This will clear all your focus history, telemetry, analytics, streak, and group memberships. Your Google login remains active.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-border bg-[#0E0E10] cursor-pointer group hover:border-zinc-700 transition-colors">
                <input
                  type="checkbox"
                  checked={resetConfirmedChecked}
                  onChange={(e) => setResetConfirmedChecked(e.target.checked)}
                  disabled={resettingData}
                  className="h-4.5 w-4.5 rounded border-border bg-[#111113] text-amber-500 focus:ring-amber-500 accent-amber-500 mt-0.5"
                />
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors leading-relaxed">
                  I understand that resetting my application data will erase all my focus history and cannot be undone.
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleResetData}
                disabled={resettingData || !resetConfirmedChecked}
                className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                {resettingData ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-950" />
                    <span>Resetting Application Data...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-4 w-4" />
                    <span>Yes, Reset All My Data</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setShowResetModal(false);
                  setResetConfirmedChecked(false);
                }}
                disabled={resettingData}
                className="btn-secondary w-full py-2.5 text-xs font-semibold border-none bg-transparent hover:bg-white/5"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Account Deletion Confirmation Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[440px] premium-card p-8 border border-error/20 space-y-6 shadow-2xl relative">
            <button 
              onClick={() => {
                setShowDeleteModal(false);
                setDeleteConfirmedChecked(false);
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-error/20 bg-error/5 text-error">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-md font-bold text-foreground tracking-tight">Are you absolutely sure?</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This action cannot be undone. To proceed, please confirm.
                </p>
              </div>
            </div>

            {/* Inputs based on auth provider */}
            <div className="space-y-4">
              <label className="flex items-start gap-2.5 p-3 rounded-lg border border-border bg-[#0E0E10] cursor-pointer group">
                <input
                  type="checkbox"
                  checked={deleteConfirmedChecked}
                  onChange={(e) => setDeleteConfirmedChecked(e.target.checked)}
                  disabled={deletingAccount}
                  className="h-4.5 w-4.5 rounded border-border bg-[#111113] text-error focus:ring-error accent-error mt-0.5"
                />
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors leading-relaxed">
                  I understand that deleting my profile is permanent and irreversible.
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleDeleteAccount}
                disabled={deletingAccount || !deleteConfirmedChecked}
                className="btn-danger w-full py-2.5 text-xs font-semibold"
              >
                {deletingAccount ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Deleting Profile...</span>
                  </>
                ) : (
                  <span>Yes, Delete Account Permanently</span>
                )}
              </button>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmedChecked(false);
                }}
                disabled={deletingAccount}
                className="btn-secondary w-full py-2.5 text-xs font-semibold border-none bg-transparent hover:bg-white/5"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
