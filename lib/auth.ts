import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  sendEmail,
  buildVerificationEmail,
  buildPasswordResetEmail,
} from "@/lib/email";
import { emailOTP, username } from "better-auth/plugins";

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

  // Enable standard Email & Password authentication with mandatory email verification
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true, // Prevent signing in if email is unverified
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // Revoke all sessions when a user resets their password for security
    revokeSessionsOnPasswordReset: true,
    // Send password reset emails via Resend
    sendResetPassword: async ({ user, url }, _request) => {
      const { subject, html, text } = buildPasswordResetEmail(user.name, url);
      await sendEmail({ to: user.email, subject, html, text });
    },
  },

  // Configure email verification flow
  emailVerification: {
    sendOnSignUp: false, // Automatically send verification email on signup (disabled in favor of OTP)
    autoSignInAfterVerification: true, // Sign user in immediately after verifying
    sendVerificationEmail: async ({ user, url }, _request) => {
      const { subject, html, text } = buildVerificationEmail(user.name, url);
      await sendEmail({ to: user.email, subject, html, text });
    },
  },

  // Configure OAuth login providers
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },

  // User config
  user: {
    // Allow users to delete their own account
    deleteUser: {
      enabled: true,
    },
    changeEmail: {
      enabled: true,
    },
    additionalFields: {
      username: { type: "string", required: false },
      timezone: { type: "string", required: false },
      language: { type: "string", required: false },
      marketingEmails: { type: "boolean", required: false },
      securityEmails: { type: "boolean", required: false },
      pendingEmail: { type: "string", required: false },
    },
  },

  // Account linking — allows Google users to also use email/password and vice versa
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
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

  plugins: [
    emailOTP({
      sendVerificationOnSignUp: true,
      async sendVerificationOTP({ email, otp, type }) {
        if (type === "email-verification") {
          const subject = "Verify your email address — SecureSandbox";
          const text = `Hi,\n\nYour email verification code is: ${otp}\n\nIt expires in 5 minutes.\n\n— SecureSandbox`;
          const html = `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #2a2a2e; border-radius: 8px; background-color: #1c1c1f; color: #f5f5f5;">
              <h2 style="color: #34d399; margin-bottom: 16px; font-size: 20px; font-weight: bold;">Verify your email address</h2>
              <p style="font-size: 14px; color: #a1a1aa; line-height: 1.5;">Thanks for signing up. Please use the following One-Time Password (OTP) to verify your email address:</p>
              <div style="font-size: 26px; font-weight: bold; letter-spacing: 6px; padding: 14px; background-color: #111113; border: 1px solid #2a2a2e; border-radius: 8px; text-align: center; margin: 24px 0; color: #34d399;">
                ${otp}
              </div>
              <p style="font-size: 11px; color: #71717a; line-height: 1.4;">This OTP code expires in 5 minutes. If you did not request this verification, you can safely ignore this email.</p>
            </div>
          `;
          await sendEmail({ to: email, subject, html, text });
        }
      },
    }),
    username(),
  ],

  databaseHooks: {
    user: {
      update: {
        before: async (data, ctx) => {
          if (data.email) {
            return {
              data: {
                ...data,
                pendingEmail: null,
              },
            };
          }
          return { data };
        },
      },
    },
  },

  // Environment secrets
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL && !process.env.BETTER_AUTH_URL.includes("localhost")
    ? process.env.BETTER_AUTH_URL
    : (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
});

// Infer type definitions for server usage
export type Session = typeof auth.$Infer.Session;
