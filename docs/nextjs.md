# Next.js App Router Architecture & Request Routing

This sandbox uses Next.js 16 (App Router) combined with React Server Components (RSC) and Server Actions for data mutations.

---

## 1. Directory Structure and App Router

Next.js uses a file-system-based router where folders define routes. In this application, folders are placed directly at the project root:

*   **`app/page.tsx`**: The main public landing page.
*   **`app/signup/page.tsx`** & **`app/signin/page.tsx`**: Registration and authentication pages.
*   **`app/dashboard/page.tsx`**: Protected developer panel checking database connection health.
*   **`app/profile/page.tsx`**: Protected profile configuration page showing active credentials.
*   **`app/notes/page.tsx`**: Protected CRUD management screen for private text records.
*   **`app/supabase-test/page.tsx`**: A route verifying Direct Supabase SDK client/server queries.

---

## 2. Server Components vs. Client Components

Next.js separates components by runtimes to optimize payload sizes and backend database efficiency.

### Server Components (Default)
Most pages (Home, Dashboard, Profile, Notes) are Server Components.
*   **Direct Database Access**: They query Supabase directly using Drizzle (`db.select()`) without requiring an intermediary API fetch.
*   **Zero Client-Side JavaScript**: DB query drivers and secret credentials stay on the server.
*   **Security**: Authenticate users securely by checking HTTP-only cookies before compiling HTML.

### Client Components (`"use client"`)
Interactive parts (Navbar, forms, modal overlays) are marked as Client Components.
*   **State & Effects**: Handle reactive inputs, loading spinners, state mutations, and browser events.
*   **Examples**:
    *   [SignInForm.tsx](file:///home/pawan/Documents/Better-auth/components/SignInForm.tsx): Manages form variables and login submissions.
    *   [NotesManager.tsx](file:///home/pawan/Documents/Better-auth/components/NotesManager.tsx): Manages interactive modals (Add, Edit, Delete) and local search filtering.

---

## 3. Server Actions: `actions/notes.ts`
To perform secure database write operations from Client Components, we use Server Actions.
*   **Syntax**: Denoted with `"use server"` at the top of the file.
*   **Security**: They run strictly on the server. In [notes.ts](file:///home/pawan/Documents/Better-auth/actions/notes.ts), every action:
    1.  Awaits request headers and checks the Better Auth session (`getSession`).
    2.  Validates that the user is authenticated.
    3.  Constrains Drizzle database writes and deletions by appending a `where(eq(notes.userId, session.user.id))` filter, preventing users from editing or deleting other profiles' records.
*   **Revalidation**: Calls `revalidatePath("/notes")` to clear the Next.js page cache, forcing the Server Component to pull fresh database records immediately.

---

## 4. Route Interception: `proxy.ts`
Next.js 16 deprecates `middleware.ts` in favor of a network proxy file called `proxy.ts`.
*   **Location**: Placed at the root directory of the project.
*   **Functionality**: Intercepts requests matching our configured routes before they hit the page components:
    *   If a guest attempts to visit `/dashboard`, `/profile`, or `/notes`, it detects the lack of a `better-auth.session_token` cookie and redirects them to `/signin`.
    *   If a logged-in user attempts to open `/signin` or `/signup`, it intercepts the request and redirects them directly to the `/dashboard`.
    *   It chains and executes the Supabase SSR session-refreshing middleware in the background.
