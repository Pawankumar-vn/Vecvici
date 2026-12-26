"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  username: string | null;
  timezone?: string;
  language?: string;
}

export interface ClientSession {
  user: ClientUser;
  session: {
    id: string;
    userId: string;
    expiresAt: string;
  };
}

export function useSession() {
  const [data, setData] = useState<ClientSession | null>(null);
  const [isPending, setIsPending] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          setData(json?.user ? json : null);
        } else {
          setData(null);
        }
      } catch {
        if (active) setData(null);
      } finally {
        if (active) setIsPending(false);
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session) {
        loadSession();
      } else {
        setData(null);
        setIsPending(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return { data, isPending };
}

export const signIn = {
  social: async ({
    provider,
    callbackURL = "/dashboard",
    prompt,
  }: {
    provider: "google";
    callbackURL?: string;
    prompt?: string;
  }) => {
    const supabase = createClient();
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || "";

    const safeNext =
      callbackURL.startsWith("/") && !callbackURL.startsWith("//")
        ? callbackURL
        : "/dashboard";

    const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo,
        queryParams: prompt ? { prompt } : undefined,
      },
    });

    if (error) {
      throw error;
    }
  },
};

export async function signOut(opts?: {
  fetchOptions?: { onSuccess?: () => void };
}) {
  const supabase = createClient();
  await supabase.auth.signOut();
  opts?.fetchOptions?.onSuccess?.();
}

export const authClient = {
  signIn,
  signOut,
  useSession,
};
