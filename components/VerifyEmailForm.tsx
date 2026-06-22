"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Mail, Loader2, ArrowLeft, CheckCircle, AlertCircle, Info } from "lucide-react";

interface VerifyEmailFormProps {
  userEmail: string;
}

export default function VerifyEmailForm({ userEmail }: VerifyEmailFormProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const email = userEmail || session?.user?.email || "";

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMessage("No email address provided. Please register first.");
      return;
    }
    if (!otpCode.trim()) {
      setErrorMessage("Please enter the verification code.");
      return;
    }
    if (otpCode.trim().length !== 6) {
      setErrorMessage("The verification code must be exactly 6 digits.");
      return;
    }

    setVerifying(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const { data, error } = await authClient.emailOtp.verifyEmail({
        email: email,
        otp: otpCode.trim(),
      });

      if (error) {
        setVerifying(false);
        setErrorMessage(error.message || "Invalid or expired verification code.");
      } else {
        setVerifying(false);
        setSuccessMessage("Email verified successfully! Redirecting you to the console...");
        setTimeout(() => {
          router.push("/dashboard");
          router.refresh();
        }, 1500);
      }
    } catch (err: any) {
      setVerifying(false);
      setErrorMessage(err.message || "An unexpected error occurred during verification.");
    }
  };

  const handleResend = async () => {
    if (!email) {
      setErrorMessage("No email address provided. Please register first.");
      return;
    }
    
    setLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: email,
        type: "email-verification",
      });

      if (error) {
        setLoading(false);
        setErrorMessage(error.message || "Failed to resend verification code.");
      } else {
        setLoading(false);
        setSuccessMessage("Verification code resent successfully! Check your server console.");
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMessage(err.message || "An unexpected error occurred.");
    }
  };

  const handleBackToSignIn = () => {
    router.push("/signin");
  };

  return (
    <div className="w-full max-w-[440px] premium-card p-8 shadow-xl text-center space-y-6 border border-border">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 text-accent border border-accent/20">
        <Mail className="h-5.5 w-5.5" />
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-bold text-foreground tracking-tight">Verify your email</h2>
        <p className="text-xs text-muted-foreground leading-relaxed px-4">
          {email 
            ? "We sent a 6-digit verification code to the following address:" 
            : "Please check your email inbox to verify your account registration code."
          }
        </p>
        {email && (
          <div className="text-xs font-mono font-semibold text-accent select-all py-1.5 px-4 bg-[#111113] border border-border rounded-md inline-block">
            {email}
          </div>
        )}
      </div>

      {/* OTP Code Form */}
      {email && (
        <form onSubmit={handleVerify} className="space-y-4 text-left">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
              6-Digit Verification Code
            </label>
            <input
              type="text"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
              placeholder="123456"
              disabled={verifying || loading}
              className="premium-input w-full py-2.5 text-center text-lg font-mono font-bold tracking-[8px] focus:tracking-[8px]"
            />
          </div>

          <button
            type="submit"
            disabled={verifying || loading || otpCode.length !== 6}
            className="btn-primary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2 mt-2"
          >
            {verifying ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Verifying Code...</span>
              </>
            ) : (
              <span>Verify Code</span>
            )}
          </button>
        </form>
      )}

      <div className="p-4 rounded-lg bg-white/5 border border-border text-left space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
          <Info className="h-3.5 w-3.5 text-accent" />
          <span>Sandbox Mode Notice</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Since we are in a sandbox development environment, actual emails are not dispatched. Look at your **backend server console terminal** to retrieve the verification OTP code and submit it above.
        </p>
      </div>

      {/* Status Notifications */}
      {successMessage && (
        <div className="flex items-start gap-2.5 rounded-md border border-success/20 bg-success/5 p-3.5 text-xs text-success text-left">
          <CheckCircle className="h-4 w-4 shrink-0 mt-0.5 text-success" />
          <span className="font-medium leading-relaxed">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-start gap-2.5 rounded-md border border-error/20 bg-error/5 p-3.5 text-xs text-error text-left">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-error" />
          <span className="font-medium leading-relaxed">{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 pt-2">
        {email && (
          <button
            onClick={handleResend}
            disabled={loading || verifying}
            className="btn-secondary w-full py-2.5 text-xs font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Resending...</span>
              </>
            ) : (
              <span>Resend Code</span>
            )}
          </button>
        )}

        <button
          onClick={handleBackToSignIn}
          className="btn-secondary w-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2 border-none bg-transparent hover:bg-white/5"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </div>
  );
}
