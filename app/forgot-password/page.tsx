"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Mail, ArrowLeft, Loader2, AlertCircle, CheckCircle, ShieldAlert } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: resetError } = await authClient.requestPasswordReset({
        email: email.trim(),
        // Point to the reset-password route we are creating
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (resetError) {
        setError(resetError.message || "Failed to request password reset.");
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex-grow flex items-center justify-center py-20 px-4 bg-background">
      <div className="w-full max-w-[400px] premium-card p-8 shadow-xl border border-border">
        
        {/* Card Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-accent">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground tracking-tight">Reset password</h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {!success 
                ? "Enter your email address and we will send you a secure recovery link." 
                : "Check your inbox for password recovery instructions."
              }
            </p>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-md border border-error/20 bg-error/5 p-3.5 text-xs text-error">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {/* Success State */}
        {success ? (
          <div className="space-y-6">
            <div className="flex items-start gap-2.5 rounded-md border border-success/20 bg-success/5 p-3.5 text-xs text-success">
              <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span className="font-medium leading-relaxed">
                If an account exists for {email}, a recovery link has been generated. Check your server/backend console output to copy the link.
              </span>
            </div>

            <div className="p-4 rounded-lg bg-white/5 border border-border text-left space-y-1.5">
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                <strong>Sandbox Notice:</strong> Check the terminal logs of your backend server/console. You will see a `[DEV EMAIL]` header containing the reset link. Paste that link into your browser to set a new password.
              </p>
            </div>

            <Link
              href="/signin"
              className="btn-secondary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground/60">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  disabled={loading}
                  className="premium-input w-full pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-xs font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending reset link...</span>
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>

            <div className="pt-2 text-center">
              <Link
                href="/signin"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground font-medium transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
