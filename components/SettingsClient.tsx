"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { authClient, signOut } from "@/lib/auth-client";
import { 
  User, Mail, Lock, Settings, Trash2, Loader2, 
  CheckCircle, AlertCircle, Clock, X, ShieldAlert,
  Eye, EyeOff, Flame
} from "lucide-react";
import { 
  checkUsernameAvailability, 
  requestEmailChangeAction, 
  cancelEmailChangeAction, 
  deleteAccountAction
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
  providers,
  profileStats 
}: SettingsClientProps) {
  const router = useRouter();
  const { user } = userSession;

  const stats = useMemo(() => profileStats || {
    todayHours: 0,
    weekHours: 0,
    monthHours: 0,
    lifetimeHours: 0,
    streak: { currentStreak: 0, longestStreak: 0, freezeCount: 1, freezeUsedThisMonth: false },
    leaderboardRank: 10,
    isGrandmaster: false,
  }, [profileStats]);

  // Active Tab State
  const [activeTab, setActiveTab] = useState<"profile" | "email-password" | "danger">("profile");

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
  // Tab 2: Email & Password States & Functions
  // ----------------------------------------------------
  const [newEmail, setNewEmail] = useState("");
  const [pendingEmailState, setPendingEmailState] = useState(user.pendingEmail || null);
  const [requestingEmail, setRequestingEmail] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const isGoogleUser = providers.includes("google") && !providers.includes("credential");
  const isLinkedUser = providers.includes("google") && providers.includes("credential");

  const passwordStrength = useMemo(() => {
    if (!newPassword) return { score: 0, label: "Empty", color: "bg-border" };
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;

    switch (score) {
      case 1: return { score, label: "Weak", color: "bg-error" };
      case 2: return { score, label: "Medium", color: "bg-warning" };
      case 3: return { score, label: "Good", color: "bg-accent" };
      case 4: return { score, label: "Strong", color: "bg-success" };
      default: return { score: 0, label: "Too Short", color: "bg-error" };
    }
  }, [newPassword]);

  const handleRequestEmailChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    setRequestingEmail(true);
    try {
      // 1. Run Server Action validation & set pendingEmail in database
      const res = await requestEmailChangeAction(newEmail.trim());
      if (!res.success) {
        throw new Error(res.error || "Email already in use.");
      }

      // 2. Trigger Better Auth Client changeEmail flow which fires the verification email
      const { error: changeError } = await authClient.changeEmail({
        newEmail: newEmail.trim().toLowerCase(),
        callbackURL: `${window.location.origin}/profile`,
      });

      if (changeError) {
        // Revert database pendingEmail if auth client fails
        await cancelEmailChangeAction();
        throw new Error(changeError.message || "Failed to trigger verification email.");
      }

      setPendingEmailState(newEmail.trim().toLowerCase());
      setNewEmail("");
      showToast("Verification email sent to new address! Check server console.", "success");
      router.refresh();
    } catch (err: any) {
      showToast(err.message || "Failed to request email change.", "error");
    } finally {
      setRequestingEmail(false);
    }
  };

  const handleCancelEmailChange = async () => {
    setRequestingEmail(true);
    try {
      const res = await cancelEmailChangeAction();
      if (!res.success) {
        throw new Error(res.error);
      }
      setPendingEmailState(null);
      showToast("Pending email change cancelled.", "success");
      router.refresh();
    } catch (err: any) {
      showToast(err.message || "Failed to cancel request.", "error");
    } finally {
      setRequestingEmail(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingEmailState) return;
    setRequestingEmail(true);
    try {
      const { error: changeError } = await authClient.changeEmail({
        newEmail: pendingEmailState,
        callbackURL: `${window.location.origin}/profile`,
      });

      if (changeError) {
        throw new Error(changeError.message);
      }

      showToast("Verification email resent! Check server console.", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to resend verification.", "error");
    } finally {
      setRequestingEmail(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGoogleUser && !currentPassword) {
      showToast("Current password is required.", "error");
      return;
    }

    if (newPassword.length < 8) {
      showToast("New password must be at least 8 characters.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    setSavingPassword(true);
    try {
      let error = null;

      if (isGoogleUser) {
        // Create password for Google-only users
        const { error: linkError } = await authClient.changePassword({
          newPassword: newPassword,
          // If they don't have a password, they pass currentPassword as empty
          currentPassword: "",
          revokeOtherSessions: true,
        });
        error = linkError;
      } else {
        // Change password for standard users
        const { error: changeError } = await authClient.changePassword({
          currentPassword: currentPassword,
          newPassword: newPassword,
          revokeOtherSessions: true,
        });
        error = changeError;
      }

      if (error) {
        throw new Error(error.message || "Failed to update password.");
      }

      showToast("Password updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch (err: any) {
      showToast(err.message || "Failed to update password.", "error");
    } finally {
      setSavingPassword(false);
    }
  };

  // ----------------------------------------------------
  // Tab 3: Account Deletion (Danger Zone)
  // ----------------------------------------------------
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmedChecked, setDeleteConfirmedChecked] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  const handleDeleteAccount = async () => {
    if (!isGoogleUser && !deletePassword) {
      showToast("Please enter your password to confirm.", "error");
      return;
    }

    if (isGoogleUser && !deleteConfirmedChecked) {
      showToast("Please check the confirmation box.", "error");
      return;
    }

    setDeletingAccount(true);
    try {
      // 1. Run server action to verify password (if credential user) and delete user
      const res = await deleteAccountAction(isGoogleUser ? undefined : deletePassword);
      if (!res.success) {
        throw new Error(res.error || "Password verification failed.");
      }

      // 2. Logout on the client side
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
            Configure profile credentials, security credentials, and user parameters.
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
            <button
              onClick={() => setActiveTab("email-password")}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all text-left whitespace-nowrap cursor-pointer ${
                activeTab === "email-password" 
                  ? "bg-accent/10 border border-accent/20 text-foreground" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent"
              }`}
            >
              <Mail className="h-4 w-4" />
              <span>Email & Password</span>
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
                  <div className="h-16 w-16 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-xl font-bold text-accent select-none">
                    {(fullName || user.name || user.email || "?").charAt(0).toUpperCase()}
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

                {/* Read Only Meta Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-lg bg-[#0E0E10] border border-border text-xs leading-relaxed space-y-1 md:space-y-0">
                  <div className="space-y-1.5">
                    <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Registered Email</span>
                    <p className="text-foreground flex items-center gap-2 truncate">
                      <span>{user.email}</span>
                      {user.emailVerified ? (
                        <span className="text-[9px] font-bold bg-success/10 border border-success/20 text-success px-1.5 py-0.5 rounded">Verified</span>
                      ) : (
                        <span className="text-[9px] font-bold bg-warning/10 border border-warning/20 text-warning px-1.5 py-0.5 rounded">Unverified</span>
                      )}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Account Creation Date</span>
                    <p className="text-foreground font-mono">
                      {user.createdAt ? new Date(user.createdAt).toLocaleString() : "6/18/2026, 7:17:20 PM"}
                    </p>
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
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="John Doe"
                        disabled={savingProfile}
                        className="premium-input w-full px-3.5 py-2.5 text-sm"
                      />
                      <p className="text-[10px] text-zinc-500 font-medium">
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
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
                        placeholder="johndoe"
                        disabled={savingProfile}
                        className="premium-input w-full px-3.5 py-2.5 text-sm"
                      />
                      <p className="text-[10px] text-zinc-500 font-medium">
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

            {/* TAB 2: EMAIL & PASSWORD */}
            {activeTab === "email-password" && (
              <div className="space-y-6 animate-fade-in">
                
                {/* Email Management Card */}
                <div className="premium-card p-6 sm:p-8 space-y-6">
                  <h3 className="text-sm font-bold text-foreground border-b border-border/60 pb-3 flex items-center gap-2">
                    <Mail className="h-4.5 w-4.5 text-accent" />
                    <span>Email Management</span>
                  </h3>

                  {pendingEmailState ? (
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg border border-warning/20 bg-warning/5 text-xs space-y-3">
                        <div className="flex items-start gap-2.5 text-warning font-bold">
                          <Clock className="h-4.5 w-4.5 shrink-0 text-warning" />
                          <span>Pending Email Change Request</span>
                        </div>
                        <p className="text-muted-foreground leading-relaxed">
                          We have sent a verification code link to the address <span className="font-semibold text-foreground select-all">{pendingEmailState}</span>. 
                          The email address will not be updated until you click the link to confirm ownership.
                        </p>
                        <div className="p-2.5 rounded bg-white/5 border border-border font-mono text-[10px] text-muted-foreground leading-normal">
                          <strong>Sandbox notice:</strong> Since actual emails are mock logs, open your **backend server console terminal** to copy the verification link.
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-3">
                        <button
                          type="button"
                          onClick={handleResendVerification}
                          disabled={requestingEmail}
                          className="btn-primary w-full sm:w-auto py-2 text-xs font-semibold"
                        >
                          {requestingEmail ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <span>Resend Verification Email</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEmailChange}
                          disabled={requestingEmail}
                          className="btn-secondary w-full sm:w-auto py-2 text-xs font-semibold text-error hover:bg-error/5 border-error/20"
                        >
                          {requestingEmail ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <span>Cancel Change Request</span>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleRequestEmailChange} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                            New Email Address
                          </label>
                          <input
                            type="email"
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            placeholder="new-email@domain.com"
                            disabled={requestingEmail}
                            className="premium-input w-full px-3 py-2 text-sm"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={requestingEmail || !newEmail}
                          className="btn-primary py-2 px-5 text-xs font-semibold h-[38px] flex items-center justify-center"
                        >
                          {requestingEmail ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Requesting...</span>
                            </>
                          ) : (
                            <span>Request Email Change</span>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                {/* Password Management Card */}
                <div className="premium-card p-6 sm:p-8 space-y-6">
                  <h3 className="text-sm font-bold text-foreground border-b border-border/60 pb-3 flex items-center gap-2">
                    <Lock className="h-4.5 w-4.5 text-accent" />
                    <span>Password Management</span>
                  </h3>

                  {isGoogleUser ? (
                    <div className="p-4 rounded-lg border border-border bg-[#0E0E10] text-xs space-y-3 leading-relaxed">
                      <div className="flex items-center gap-2 text-foreground font-bold">
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#EA4335"
                            d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.13-5.136 4.13A5.4 5.4 0 0 1 8.53 13.07a5.4 5.4 0 0 1 5.46-5.46c1.45 0 2.75.56 3.73 1.48l3.12-3.12C18.88 4.09 16.59 3 14 3 8.53 3 4 7.53 4 13s4.53 10 10 10c5.36 0 9.87-3.87 9.87-10 0-.6-.06-1.12-.13-1.715z"
                          />
                        </svg>
                        <span>Managed via Google Authentication</span>
                      </div>
                      <p className="text-muted-foreground">
                        Your account is currently using Google single sign-on (SSO). You do not have a local password set up. 
                        If you want, you can create a password below to allow email/password logging as well.
                      </p>
                    </div>
                  ) : isLinkedUser && (
                    <div className="p-3.5 rounded-lg border border-success/20 bg-success/5 text-[11px] text-success leading-relaxed flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>Your account is linked with Google SSO and has a local password configured.</span>
                    </div>
                  )}

                  <form onSubmit={handleChangePassword} className="space-y-4">
                    {!isGoogleUser && (
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          Current Password
                        </label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          disabled={savingPassword}
                          className="premium-input w-full px-3 py-2 text-sm"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          {isGoogleUser ? "Create Password" : "New Password"}
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={savingPassword}
                            className="premium-input w-full px-3 pr-10 py-2 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>

                        {newPassword && (
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-muted-foreground">Strength:</span>
                              <span className="font-bold text-foreground">{passwordStrength.label}</span>
                            </div>
                            <div className="grid grid-cols-4 gap-1.5 h-1">
                              {[1, 2, 3, 4].map((idx) => (
                                <div
                                  key={idx}
                                  className={`h-full rounded-full transition-all ${
                                    idx <= passwordStrength.score ? passwordStrength.color : "bg-white/5"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                          Confirm Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          disabled={savingPassword}
                          className="premium-input w-full px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="submit"
                        disabled={savingPassword || !newPassword || !confirmPassword}
                        className="btn-primary py-2 px-5 text-xs font-semibold"
                      >
                        {savingPassword ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Saving password...</span>
                          </>
                        ) : (
                          <span>{isGoogleUser ? "Create Password Credential" : "Change Password"}</span>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}





            {/* TAB 5: DANGER ZONE */}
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

      {/* Account Deletion Confirmation Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-[440px] premium-card p-8 border border-error/20 space-y-6 shadow-2xl relative">
            <button 
              onClick={() => {
                setShowDeleteModal(false);
                setDeletePassword("");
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
                  This action cannot be undone. To proceed, please confirm your identity.
                </p>
              </div>
            </div>

            {/* Inputs based on auth provider */}
            <div className="space-y-4">
              {isGoogleUser ? (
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
              ) : (
                <div className="space-y-1.5 text-left">
                  <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground/60">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={deletingAccount}
                      className="premium-input w-full pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleDeleteAccount}
                disabled={deletingAccount || (!isGoogleUser && !deletePassword) || (isGoogleUser && !deleteConfirmedChecked)}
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
                  setDeletePassword("");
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
