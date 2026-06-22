# 🎯 Vecvici

> **Refine your focus, Measure execution.** 

Vecvici is a professional, high-performance web workspace designed for deep work. It blends a clean, distraction-free Pomodoro/focus timer with silent peer-to-peer accountability groups, gamified leaderboards, and detailed productivity analytics. 

Built with **Next.js 16**, **Better Auth**, **Drizzle ORM**, and **Supabase PostgreSQL**, Vecvici provides a state-of-the-art framework for maintaining flow state and eliminating distraction.

---

## ⚡ Core Features

* ⏱️ **Deep Work Focus Blocks**  
  An interactive, clean Pomodoro focus timer with customized sessions. Tag sessions by project/label (e.g., Development, Design, Research) to log time with precision.
* 👥 **Silent Accountability Groups**  
  Create or join focus rooms alongside peers. See live focus status updates of members in real-time, gaining the motivation of group productivity without the distraction of video calls.
* 📊 **Interactive Analytics Dashboard**  
  Track your progress with a suite of visual tools:
  * **Activity Heatmap:** Visual daily density tracking.
  * **Month Calendar:** High-level view of focus days.
  * **Project Distribution:** Pie charts detailing where your hours are spent.
  * **Summary Charts:** Daily/weekly trends to monitor productivity spikes.
* 🏆 **Gamified Progress & Leaderboards**  
  Build and protect focus streaks. Gain rank badges and climb the global leaderboard to make deep work a compounding habit.
* 🔐 **Secure Auth & Settings Client**  
  Full authentication flow powered by Better Auth, including secure sign-up, sign-in, email verification, password reset, profile customization, and custom username availability checks.

---

## 🛠️ Technology Stack

* **Framework:** [Next.js 16 (App Router)](https://nextjs.org/) utilizing React Server Components (RSC) and Server Actions for optimal security and performance.
* **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) with a curated dark-mode glassmorphism theme and custom animations.
* **Database & ORM:** [Supabase (PostgreSQL)](https://supabase.com/) mapped and managed via [Drizzle ORM](https://orm.drizzle.team/).
* **Authentication:** [Better Auth](https://www.better-auth.com/) implementing credentials auth, session cookies, password verification, and path interception middleware.
* **Icons:** [Lucide React](https://lucide.dev/) for cohesive typography and vector iconography.

---

## 📂 Project Structure

The project maintains a flat, src-less directory structure designed for Next.js App Router performance:

```text
├── actions/             # Next.js Server Actions (e.g., profile changes, goal settings)
├── app/                 # Page routing, layouts, and backend API endpoints
├── components/          # Reusable UI components (Timer, Navbar, Dashboard widgets)
├── db/                  # Database connections and Drizzle schema schemas
├── docs/                # Developer reference guides and schemas
├── drizzle/             # Generated database SQL migration scripts
├── lib/                 # Core utility wrappers (Better Auth client/server configurations)
├── public/              # Public asset folder (favicon, system static files)
├── scripts/             # Local helper utilities for seeding database or debugging queries
├── proxy.ts             # Next.js Edge-safe route gatekeeper and access control
├── drizzle.config.ts    # Drizzle Kit migration configuration
└── .env.example         # Blank template for project environment secrets
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v20+ recommended) and a running [Supabase PostgreSQL](https://supabase.com/) database.

### 2. Configure Environment Variables
Copy `.env.example` to create your local environment file:
```bash
cp .env.example .env
```
Populate the variables in your new `.env` file:
* **DATABASE_URL:** Your Supabase connection string (`postgresql://postgres:...`).
* **BETTER_AUTH_SECRET:** A random 32-character security key (generated using `openssl rand -base64 32`).
* **BETTER_AUTH_URL:** Your local hosting URL (`http://localhost:3000`).
* **NEXT_PUBLIC_APP_URL:** Public application client URL (`http://localhost:3000`).

### 3. Setup the Database Schema
Synchronize your Drizzle schemas with your Supabase database:
```bash
# Push schema structure directly
npm run db:push

# Generate migrations (if tracking versions)
npm run db:generate

# Execute migrations
npm run db:migrate
```

### 4. Seed Seed Data (Optional)
If you want to view a populated dashboard and see focus logs immediately, run the database seeder:
```bash
npx tsx scripts/scratch-seed-sessions.ts
```

### 5. Run the Application
Fire up the local Turbopack development server:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser!

---

## 🔒 Security Best Practices
* **No committed secrets:** The `.env` file is excluded from git in `.gitignore`.
* **Database Access:** Database calls are locked inside Server Components and Server Actions. API tokens never leak to client bundles.
* **Route Interception:** Route gating is run at the edge level using `proxy.ts`, redirecting unauthenticated traffic instantly before pages render.
