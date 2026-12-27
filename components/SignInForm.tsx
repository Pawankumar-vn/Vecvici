"use client";

import { useState } from "react";
import { signIn } from "@/lib/auth-client";
import { AlertCircle, Loader2 } from "lucide-react";

interface SignInFormProps {
  callbackUrl: string;
  initialError?: string;
}

const ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed:
    "Sign-in could not be completed. Please try again and check that Google OAuth is configured in Supabase.",
};

export default function SignInForm({ callbackUrl, initialError }: SignInFormProps) {
  const [error, setError] = useState<string | null>(
    initialError ? ERROR_MESSAGES[initialError] || initialError : null
  );
  const [loading, setLoading] = useState(false);

  const getSafeCallbackUrl = (url: string) => {
    if (!url || typeof url !== "string" || !url.startsWith("/") || url.startsWith("//")) {
      return "/dashboard";
    }
    return url;
  };

  const safeCallbackUrl = getSafeCallbackUrl(callbackUrl);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: safeCallbackUrl,
      });
    } catch (err: any) {
      setLoading(false);
      setError(err.message || "An unexpected error occurred during Google sign-in.");
    }
  };

  return (
    <div className="relative flex-grow flex items-center justify-center py-20 px-4 bg-background select-none animate-fade-in">
      {/* Background radial highlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-accent/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="w-full max-w-[400px] premium-card p-8 shadow-2xl border border-border/80 bg-card rounded-2xl relative z-10">
        {/* Card Header & Branding */}
        <div className="text-center space-y-4 mb-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 text-accent shadow-sm hover:border-accent/30 transition-all duration-300">
            <svg viewBox="0 0 100 100" className="h-7 w-7 fill-white" fillRule="evenodd">
              <path d="M 15 15 L 45 15 L 60 45 L 75 15 L 85 15 L 50 85 Z" />
              <path d="M 28.5 22 L 36.5 22 L 55 59 L 64.5 40 L 56.5 40 L 47 59 Z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-foreground tracking-wider uppercase">Vecvici</h2>
            <p className="text-xs text-muted-foreground max-w-[280px] mx-auto leading-relaxed">
              Continue to your professional focus timer & analytics workspace.
            </p>
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-lg border border-error/20 bg-error/5 p-3.5 text-xs text-error">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium leading-relaxed">{error}</div>
          </div>
        )}

        {/* Single Continue with Google Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3 px-4 flex items-center justify-center gap-3 text-xs font-semibold rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/20 active:scale-[0.98] transition-all duration-200 cursor-pointer shadow-md text-foreground disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-accent" />
              <span className="text-muted-foreground font-medium">Connecting to Google...</span>
            </>
          ) : (
            <>
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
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
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Terms of Service / Privacy Policy Disclaimer */}
        <p className="text-[10px] text-muted-foreground/60 text-center mt-8 pt-4 border-t border-border/40 leading-relaxed font-medium">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
