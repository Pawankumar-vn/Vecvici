import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Retrieve the database connection URL from environment variables
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is missing!");
}

// Global cache to prevent multiple connection pools during hot-reloading in development
const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

const conn = globalForDb.conn ?? postgres(connectionString, { prepare: false, max: 2 });
if (process.env.NODE_ENV !== "production") {
  globalForDb.conn = conn;
}

// Export the db client configured with our database schema
export const db = drizzle(conn, { schema });
export type DbType = typeof db;
