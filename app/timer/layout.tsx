import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Deep Work Focus Timer & Pomodoro Tracker",
  description: "Improve focus and track deep work sessions in real-time with the Vecvici focus timer. Tag focus categories, adjust sessions, manage daily targets, and build consistency.",
  alternates: {
    canonical: "https://vecvici.vercel.app/timer",
  },
};

export default function TimerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
