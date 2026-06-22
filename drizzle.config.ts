import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // Path to our schema definitions file
  schema: "./db/schema.ts",
  // Directory where generated migration SQL files will be placed
  out: "./drizzle",
  // PostgreSQL dialect is used since we are connecting to Supabase PostgreSQL
  dialect: "postgresql",
  dbCredentials: {
    // Database connection URL loaded from environment variables
    url: process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/postgres",
  },
});
