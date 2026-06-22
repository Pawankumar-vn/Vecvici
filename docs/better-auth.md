# Better Auth Integration & Flow Details

Better Auth is a TypeScript-first authentication framework designed for modern web applications. In this sandbox, it is configured to handle user registrations, logins, session caching, and route protection.

---

## 1. Core Authentication Files

### Backend Configuration: `lib/auth.ts`
This is where the Better Auth backend engine is initialized.
*   **Database Adapter**: Connected using `@better-auth/drizzle-adapter`. Drizzle acts as the intermediary, translating Better Auth's database operations (user creation, session checks) into SQL queries for Supabase.
*   **Email & Password Authentication**: Activated by passing `emailAndPassword: { enabled: true }`. Better Auth handles password hashing (using the native, secure `scrypt` algorithm) and input validations in the background.
*   **Secrets and Base URL**: Environment variables (`BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`) are loaded here. The secret encrypts the session cookie, and the URL verifies request origins.

### Client-Side SDK: `lib/auth-client.ts`
For Client Components, Better Auth provides a React hook client initialized via `createAuthClient` from `better-auth/react`.
*   **`useSession()` Hook**: Used in client components (like [Navbar.tsx](file:///home/pawan/Documents/Better-auth/components/Navbar.tsx)) to fetch the user profile and session parameters.
*   **`signUp.email()` / `signIn.email()`**: Asynchronous functions that post user forms to the authentication API endpoints.
*   **`signOut()`**: Handles clearing local cookies and invalidating session keys.

### Catch-All Route: `app/api/auth/[...all]/route.ts`
Next.js uses catch-all routes to map directories to complex backend handlers.
*   The handler converts Better Auth's core functions into Next.js-friendly route handlers via `toNextJsHandler(auth.handler)`.
*   Any incoming request to `/api/auth/sign-up/email`, `/api/auth/sign-in/email`, or `/api/auth/get-session` is intercepted here and resolved.

---

## 2. Step-by-Step Request Flows

### User Registration (Sign-Up)
1.  The user submits the registration form on the `/signup` page.
2.  `authClient.signUp.email` makes a `POST` request to `/api/auth/sign-up/email` containing the name, email, and password.
3.  The catch-all route passes this request to the Better Auth engine.
4.  Better Auth:
    *   Checks the `user` table to verify if the email is unique.
    *   Generates a cryptographically secure hash of the password.
    *   Inserts a new record into the `user` table.
    *   Inserts a record into the `account` table linking the user to the `credential` login provider.
    *   Generates a new session ID and inserts a record into the `session` table.
5.  Better Auth sets a secure cookie (`better-auth.session_token`) in the user's browser and redirects them to `/dashboard`.

### User Authentication (Sign-In)
1.  The user submits their email and password on the `/signin` page.
2.  `authClient.signIn.email` posts credentials to `/api/auth/sign-in/email`.
3.  Better Auth queries the `user` and `account` tables to find matching records.
4.  It compares the input password against the stored secure hash.
5.  If verified, Better Auth inserts a new record in the `session` table, sets the `better-auth.session_token` cookie, and logs the user in.

---

## 3. Server-Side Session Retrieval
To authenticate users inside Server Components (RSC) and Server Actions without API latency, we query the session directly using:
```typescript
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const session = await auth.api.getSession({
  headers: await headers(),
});
```
*Next.js passes active session cookies along inside the headers. Better Auth extracts the cookie, runs a direct query against the Drizzle session table, and returns the active user context.*
