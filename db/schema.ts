import { pgTable, text, timestamp, boolean, integer, index, uniqueIndex } from "drizzle-orm/pg-core";

// ==========================================
// Better Auth Core Tables
// ==========================================

// User Table: Stores base user authentication information
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  username: text("username").unique(),
  timezone: text("timezone").default("UTC").notNull(),
  language: text("language").default("en").notNull(),
  marketingEmails: boolean("marketing_emails").default(false).notNull(),
  securityEmails: boolean("security_emails").default(true).notNull(),
  pendingEmail: text("pending_email"),
  isFocusing: boolean("is_focusing").default(false).notNull(),
  focusingStartedAt: timestamp("focusing_started_at"),
});

// Session Table: Manages active user sessions
export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
}, (table) => ({
  userIdIdx: index("session_user_id_idx").on(table.userId),
}));

// Account Table: Handles authentication accounts (credentials or social OAuth provider linkings)
export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  password: text("password"),
  scope: text("scope"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
}, (table) => ({
  userIdIdx: index("account_user_id_idx").on(table.userId),
}));

// Verification Table: Stores email verification tokens and codes
export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
}, (table) => ({
  valueIdx: uniqueIndex("verification_value_idx").on(table.value),
}));

// ==========================================
// Custom Tables for Focus Tracking / Timer
// ==========================================

// Category labels created by users (e.g. Coding, Reading)
export const label = pgTable("label", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  color: text("color").default("bg-accent").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("label_user_id_idx").on(table.userId),
}));

// Timer/focus session log records
export const focusSession = pgTable("focus_session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  labelId: text("label_id")
    .references(() => label.id, { onDelete: "set null" }),
  labelName: text("label_name").notNull(),
  durationSec: integer("duration_sec").notNull(),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("focus_session_user_id_idx").on(table.userId),
  userCompletedIdx: index("focus_session_user_completed_idx").on(table.userId, table.completedAt),
  completedAtIdx: index("focus_session_completed_at_idx").on(table.completedAt),
}));

// Daily goal (in hours)
export const goal = pgTable("goal", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  hoursPerDay: integer("hours_per_day").default(2).notNull(),
  hoursPerWeek: integer("hours_per_week").default(15).notNull(),
  hoursPerMonth: integer("hours_per_month").default(60).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Streak tracking parameters
export const streak = pgTable("streak", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastActiveDay: timestamp("last_active_day"),
  freezeCount: integer("freeze_count").default(1).notNull(),
  freezeUsedThisMonth: boolean("freeze_used_this_month").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Focus Group Table
export const focusGroup = pgTable("focus_group", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  isPrivate: boolean("is_private").default(false).notNull(),
  inviteCode: text("invite_code").unique().notNull(),
  createdById: text("created_by_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  createdByIdIdx: index("focus_group_created_by_idx").on(table.createdById),
}));

// Focus Group Members Junction Table
export const focusGroupMember = pgTable("focus_group_member", {
  id: text("id").primaryKey(),
  groupId: text("group_id")
    .notNull()
    .references(() => focusGroup.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("group_member_user_id_idx").on(table.userId),
  uniqueGroupMember: uniqueIndex("unique_group_member_idx").on(table.groupId, table.userId),
}));
