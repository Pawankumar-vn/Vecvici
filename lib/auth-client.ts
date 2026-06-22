import { createAuthClient } from "better-auth/react";
import { emailOTPClient, usernameClient, inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

// Initialize the client SDK for React/Next.js
export const authClient = createAuthClient({
  // Dynamically default to window.location.origin on the browser if not defined
  baseURL: process.env.NEXT_PUBLIC_APP_URL || (typeof window !== "undefined" ? window.location.origin : undefined),
  plugins: [
    emailOTPClient(),
    usernameClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});

// Destructure helper methods for simpler imports in pages
export const { signIn, signUp, signOut, useSession } = authClient;
