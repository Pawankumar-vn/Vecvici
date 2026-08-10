# Vecvici

**Live Preview:**  [vecvici.vercel.app](https://vecvici.vercel.app)

**Vecvici** is a **full-stack deep-work and productivity platform** built to help users focus, measure their actual work time, understand their productivity, and maintain consistency.

It combines a **Pomodoro/Stopwatch timer, productivity analytics, goals, streaks, progress systems, study groups, and leaderboards** into one application.

## Why Vecvici?

A normal timer only tells you how long you worked. Vecvici goes further by turning focused work into **measurable and visible progress**.

The idea is based on behavioral concepts such as **self-monitoring, feedback loops, goal-setting, consistency tracking, and social accountability**.

**Focus → Measure → Feedback → Adjust → Repeat**

The goal is not simply to track time, but to help users understand their behavior, see their progress, and maintain more consistent focused work.

## What Problem Does It Solve?

People can spend six hours at a computer without knowing how much of that time was actually focused work. Distractions, unnecessary breaks, and context switching can make actual productive time much lower than expected.

Users also commonly struggle with **consistency, motivation, and accountability**, especially when working alone.

Vecvici turns this subjective experience into measurable data:

* **Self-monitoring** — makes actual focus time visible.
* **Feedback loops** — analytics show progress and work patterns.
* **Goal-setting** — provides measurable daily, weekly, and monthly targets.
* **Consistency tracking** — streaks make repeated effort visible.
* **Progress feedback** — levels and ranks show accumulated progress.
* **Social accountability** — study groups let users focus alongside others.
* **Social comparison** — the leaderboard provides optional competition.

So Vecvici is more than a timer — it is a **behavioral feedback system for focused work**.

## Who Is It For?

Vecvici is designed for **students, developers, freelancers, and professionals** who spend significant time studying, coding, designing, researching, or doing other focused work.

It is especially useful for people who want to **measure their actual focus time, understand where their time goes, improve consistency, and work alongside others for accountability**.


## Key Features

* **Pomodoro & Stopwatch Timer** — Structured and flexible focus sessions
* **Productivity Analytics** — Daily, weekly, and monthly focus insights
* **7-Month Activity Heatmap** — Long-term visual focus history
* **Project & Focus Categories** — Understand where time is spent
* **Daily Streaks & Streak Protection** — Track and maintain consistency
* **Levels & Rank Progression** — Turn accumulated work into visible progress
* **Public & Private Study Groups** — Focus alongside others without video calls
* **Live Focusing Indicators** — See when group members are actively focusing
* **Monthly Leaderboard** — Optional social comparison and competition
* **Google OAuth Authentication** — Secure account access
* **Profile & Data Management** — Manage account and personal data

## Technology Stack

| Technology       | Purpose                                                                                                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js 16**   | A React framework used for both frontend and backend. I chose it so I could build the complete application in one project instead of maintaining a separate frontend and backend.                    |
| **React 19**     | Used to build the user interface and interactive features like the timer. I chose it because Next.js is built around React and it handles dynamic UI very well.                                      |
| **TypeScript**   | JavaScript with types. I used it to catch mistakes early and make the code safer and easier to maintain.                                                                                             |
| **Tailwind CSS** | Used for styling the application. I chose it because I can build a consistent and responsive UI quickly without writing large amounts of CSS.                                                        |
| **Better Auth**  | Handles Google login, sessions, and user authentication. I chose it over services like Clerk because I wanted authentication to stay inside my own application and database, giving me more control. |
| **Drizzle ORM**  | Connects the application with PostgreSQL and handles database queries. I chose it over Prisma because it is lightweight, TypeScript-friendly, and gives me more direct control over SQL queries.     |
| **PostgreSQL**   | Stores users, focus sessions, goals, streaks, groups, and other application data. I chose it because Vecvici has many related data tables, which fit a relational database well.                     |
| **Lucide React** | Provides the icons used in the interface. I chose it because it is simple, lightweight, and provides a consistent set of icons.                                                                      |
| **Vercel**       | Hosts the production application. I chose it because it works very well with Next.js and automatically deploys new changes from GitHub.                                                              |

## Conclusion

Vecvici combines **focus tracking, behavioral feedback, analytics, consistency, and accountability** into one full-stack productivity platform.

**Vecvici turns deep work from something users simply do into something they can measure, understand, and consistently improve.**
