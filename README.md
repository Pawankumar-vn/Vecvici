
---

## 📚 Interactive Documentation Index
We have created dedicated, step-by-step guides explaining exactly how each technology is configured, why it connects that way, and how the request flows execute under the hood:

*   🔐 **[Better Auth Integration Guide](file:///home/pawan/Documents/Better-auth/docs/better-auth.md)**: Details ibackend `auth.ts`, frontend `auth-client.ts`, route catch-all endpoints, and authentication lifecycle diagrams.
*   📐 **[Drizzle ORM & Database Schema Guide](file:///home/pawan/Documents/Better-auth/docs/drizzle-orm.md)**: Explains model mappings, cascaded foreign key relations, connection pooling parameters, and CLI commands.
*   ⚡ **[Next.js App Router Architecture Guide](file:///home/pawan/Documents/Better-auth/docs/nextjs.md)**: Outlines Server Component data-fetching, Client Components boundaries, Server Actions mutations, and Next.js 16 request proxies.
*   🔌 **[Supabase PostgreSQL & SDK Integration Guide](file:///home/pawan/Documents/Better-auth/docs/supabase.md)**: Documents managed hosting connections (SSL, port 6543), SSR cookies synchronization, and middleware refresh scripts.

---

## 📁 Project Structure
The project folders are placed directly at the root directory level (without any `/src` directory wrapping) for clean access:

```text
├── actions/         # Server Actions for DB write operations (notes.ts)
├── app/             # Next.js pages, layouts, and API routes
├── components/      # Shared React components (Navbar, SignInForm, NotesManager)
├── db/              # Drizzle ORM database instance and schemas (schema.ts, index.ts)
├── docs/            # Educational Markdown guides
├── drizzle/         # Generated SQL migration scripts
├── lib/             # Better Auth client and server instances
├── utils/           # Supabase SDK server/client utilities
├── proxy.ts         # Next.js 16 Edge-safe route gatekeeper
├── drizzle.config.ts# Drizzle Kit migration configuration
└── .env             # Application environment secrets
```

---

## 🚀 Getting Started

### 1. Configure Secrets
Open your **[.env](file:///home/pawan/Documents/Better-auth/.env)** file and ensure the database password and client keys are correct:
```env
DATABASE_URL="postgresql://postgres:your-db-password@db.avuwasutrbfosacjruqa.supabase.co:6543/postgres?sslmode=require"
NEXT_PUBLIC_SUPABASE_URL="https://avuwasutrbfosacjruqa.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_xT-oHwdZOrPvTG6eaDCslw_wD0bws4x"
BETTER_AUTH_SECRET="your-32-char-random-secret"
```

### 2. Push Tables to Database
Synchronize Drizzle schemas with your Supabase PostgreSQL database:
```bash
npm run db:push
```

### 3. Run Local Server
Start the development server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!
