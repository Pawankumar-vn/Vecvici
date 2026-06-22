# Supabase PostgreSQL & Client SDK Integration

Supabase is an open-source Firebase alternative providing a managed PostgreSQL database, authentication, file storage, and auto-generated APIs. In this sandbox, we leverage both direct PostgreSQL database connections and the Supabase SSR Client SDK.

---

## 1. Supabase PostgreSQL Connectivity

### Direct connection via Drizzle ORM
In your [.env](file:///home/pawan/Documents/Better-auth/.env) file:
```env
DATABASE_URL="postgresql://postgres:ga4pV252V959dr5m@db.avuwasutrbfosacjruqa.supabase.co:6543/postgres?sslmode=require"
```
*   **Host**: Connects directly to the Supabase database instance `db.avuwasutrbfosacjruqa.supabase.co`.
*   **Port 6543**: This port routes connections through Supabase's built-in **Connection Pooler**. Poolers manage database connection slots efficiently, allowing hundreds of serverless functions (Next.js server processes) to query the database simultaneously without hitting PostgreSQL's maximum connection limits.
*   **SSL Mode (`sslmode=require`)**: Encrypts the database connection traffic between your application server and Supabase's servers, preventing snooping or man-in-the-middle attacks.

---

## 2. Supabase Client SDK & `@supabase/ssr`

Next.js is a hybrid framework (running code on both the server and browser). We initialize helpers to create Supabase clients in both runtimes:

### Browser Client: `utils/supabase/client.ts`
Initializes a client for Client Components (`"use client"`) using `createBrowserClient` from `@supabase/ssr`.
*   Uses the public URL and public publishable key.
*   This client reads tokens directly from the browser's cookies to authenticate requests.

### Server Client: `utils/supabase/server.ts`
Initializes a client for Server Components (RSC) and Server Actions using `createServerClient` from `@supabase/ssr`.
*   **Cookie Sync**: The client requires a `cookieStore` object passed from Next.js (`cookies()`).
*   **Automatic Syncing**: It defines `getAll()` and `setAll()` callbacks. If Supabase needs to write a refreshed JWT token, it writes it directly to the Next.js cookie response headers.

---

## 3. Session Refreshing: `utils/supabase/middleware.ts`
Next.js server-side renders (SSR) pages. If a user has a Supabase session token in their cookies, that token must be verified and refreshed before the page renders, or the user's session may expire silently.

*   The middleware `createClient(request)` instantiates the Supabase Server Client.
*   The client checks if the access token needs refreshing.
*   If a refresh is executed, the new token is added to the cookies of the outgoing `NextResponse`.
*   We intercept and call this function inside **[proxy.ts](file:///home/pawan/Documents/Better-auth/proxy.ts)**, ensuring that any page navigation triggers a background session check.
