import type { User as SupabaseUser } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { createClient } from "@/lib/supabase/server";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
  username: string | null;
  timezone: string;
  language: string;
  marketingEmails: boolean;
  securityEmails: boolean;
  isFocusing: boolean;
  focusingStartedAt: Date | null;
}

export interface Session {
  user: AppUser;
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
  };
}

async function generateUniqueUsername(name: string): Promise<string> {
  const baseUsername = (name || "user")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "") || "user";

  for (let i = 0; i < 20; i++) {
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `${baseUsername}${suffix}`;
    const existing = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.username, candidate))
      .limit(1);

    if (existing.length === 0) {
      return candidate;
    }
  }

  return `${baseUsername}${Date.now().toString().slice(-4)}`;
}

export async function ensureAppUser(supabaseUser: SupabaseUser): Promise<AppUser> {
  const existing = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.id, supabaseUser.id))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const email = supabaseUser.email ?? `${supabaseUser.id}@users.local`;
  const metadata = supabaseUser.user_metadata ?? {};
  const displayName =
    metadata.full_name ||
    metadata.name ||
    email.split("@")[0] ||
    "Focus User";
  const image = metadata.avatar_url || metadata.picture || null;
  const now = new Date();
  const username = await generateUniqueUsername(displayName);

  const inserted = await db
    .insert(schema.user)
    .values({
      id: supabaseUser.id,
      name: displayName,
      email,
      emailVerified: Boolean(supabaseUser.email_confirmed_at),
      image,
      username,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .returning();

  if (inserted.length > 0) {
    return inserted[0];
  }

  const byId = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.id, supabaseUser.id))
    .limit(1);

  if (byId.length > 0) {
    return byId[0];
  }

  const byEmail = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);

  return byEmail[0];
}

export async function getServerSession(): Promise<Session | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user: supabaseUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !supabaseUser) {
      return null;
    }

    const appUser = await ensureAppUser(supabaseUser);
    if (!appUser) {
      return null;
    }

    return {
      user: appUser,
      session: {
        id: supabaseUser.id,
        userId: supabaseUser.id,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
      },
    };
  } catch (err) {
    console.error("getServerSession error:", err);
    return null;
  }
}

// Compatibility wrapper matching the existing server call sites
export const auth = {
  api: {
    getSession: async (_opts?: unknown): Promise<Session | null> => {
      return getServerSession();
    },
  },
};
