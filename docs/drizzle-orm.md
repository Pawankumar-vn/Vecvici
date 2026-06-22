# Drizzle ORM Database Configuration & Schema

Drizzle ORM is a lightweight, type-safe SQL query builder. In this application, it translates TypeScript schema definitions into PostgreSQL tables, manages database migrations, and exposes a high-level query interface.

---

## 1. Drizzle Config: `drizzle.config.ts`
Located in the project root, this file configures the Drizzle Kit CLI tool.
*   **`schema`**: Points directly to [db/schema.ts](file:///home/pawan/Documents/Better-auth/db/schema.ts) where all tables are defined.
*   **`out`**: The output folder where migration SQL scripts are generated (`/drizzle`).
*   **`dialect`**: Configured as `postgresql` since we are running on Supabase PostgreSQL.
*   **`dbCredentials`**: Points to the `DATABASE_URL` env variable to run migrations and schema pushes.

---

## 2. Database Connection Initialization: `db/index.ts`
Establishes the connection pool to Supabase.
```typescript
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
export const db = drizzle(client, { schema });
```
*   **Why `prepare: false` is critical**: Supabase routes database connections through a connection pooler. Poolers (like PgBouncer) multiplex queries from many clients. If Drizzle tries to prefetch or prepare statements, other connections may fail to execute. Setting `prepare: false` disables prepared statements, ensuring stable pooler performance.

---

## 3. Schema Architecture: `db/schema.ts`
We map TypeScript objects directly to database tables. To adhere to clean database practices, we use **camelCase in TypeScript** mapped to **snake_case in PostgreSQL columns**.

### Core Auth Tables
1.  **`user`**: Stores the basic profile parameters (id, name, email, emailVerified status, image URL, and timestamps).
2.  **`session`**: Tracks active browser sessions. Each record points to a `user.id` using a foreign key constraint (`references(() => user.id)`). When a user profile is deleted, its sessions are cleaned up automatically via `{ onDelete: "cascade" }`.
3.  **`account`**: Stores credentials (hashed passwords) or social OAuth details. Contains a foreign key reference to `user.id`.
4.  **`verification`**: Holds verification tokens used in email login verification or password reset flows.

### Custom Table: `notes`
Stores the personal notes created in the CRUD dashboard.
```typescript
export const notes = pgTable("notes", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
```
*   **`id`**: Generated on the server side using `crypto.randomUUID()`.
*   **`userId`**: Maps each note to a specific user. This foreign key ensures that notes cannot exist without a valid owner.
*   **`onDelete: "cascade"`**: If a user deletes their account, all notes belonging to that user are automatically removed by PostgreSQL.

---

## 4. Operational Migrations
*   **`npm run db:generate`**: Inspects `db/schema.ts` and generates a timestamped SQL migration file inside the `drizzle/` directory.
*   **`npm run db:push`**: An excellent command for local development that immediately syncs your typescript schemas with the database, modifying columns or adding tables without creating migration scripts.
