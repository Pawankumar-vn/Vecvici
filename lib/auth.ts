import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { eq } from "drizzle-orm";

// Initialize the Better Auth backend instance
export const auth = betterAuth({
  // Configure Better Auth to use Drizzle ORM PostgreSQL adapter
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),

  // Configure OAuth login providers
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  // Account linking options
  account: {
    accountLinking: {
      enabled: true,
      allowUnlinkingAll: true,
    },
  },

  // User config
  user: {
    // Allow users to delete their own account
    deleteUser: {
      enabled: true,
    },
    additionalFields: {
      username: { type: "string", required: false },
      timezone: { type: "string", required: false },
      language: { type: "string", required: false },
      marketingEmails: { type: "boolean", required: false },
      securityEmails: { type: "boolean", required: false },
    },
  },

  // Secure session management
  session: {
    expiresIn: 60 * 60 * 24 * 7, // Sessions expire in 7 days
    updateAge: 60 * 60 * 24, // Update session activity time once every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minute client-side cache
    },
  },

  // Enhanced cookie security
  advanced: {
    useSecureCookies: process.env.NODE_ENV === "production",
    trustedProxyHeaders: true,
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Generate a unique username from user.name
          const baseUsername = (user.name || "user")
            .toLowerCase()
            .replace(/[^a-z0-9_]/g, ""); // Remove spaces and unsupported characters
          
          let generatedUsername = "";
          let isUnique = false;
          let attempts = 0;
          const maxAttempts = 20;

          while (!isUnique && attempts < maxAttempts) {
            const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit number
            generatedUsername = `${baseUsername}${randomSuffix}`;

            // Check if username is already taken in user table
            const existing = await db
              .select()
              .from(schema.user)
              .where(eq(schema.user.username, generatedUsername))
              .limit(1);

            if (existing.length === 0) {
              isUnique = true;
            }
            attempts++;
          }

          // Fallback if unique username is still not generated
          if (!isUnique) {
            generatedUsername = `${baseUsername}${Date.now().toString().slice(-4)}`;
          }

          return {
            data: {
              ...user,
              username: generatedUsername,
            },
          };
        },
      },
    },
  },

  // Trusted origins for CSRF and origin validation on localhost
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_APP_URL,
  ].filter(Boolean) as string[],

  // Environment secrets
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
});

// Infer type definitions for server usage
export type Session = typeof auth.$Infer.Session;
