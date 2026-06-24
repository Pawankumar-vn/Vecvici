import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./components/DashboardClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

export default async function DashboardPage() {
  const pageStart = performance.now();

  // 1. Retrieve the session on the server side
  const sessionStart = performance.now();
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const sessionEnd = performance.now();

  // If no session exists, redirect to login page (double protection alongside middleware)
  if (!session) {
    redirect("/signin");
  }

  // Redirect to verify-email if user's email is not verified
  if (!session.user.emailVerified) {
    redirect(`/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  const pageEnd = performance.now();
  console.log(
    `[DASHBOARD PAGE PERF] Session retrieve: ${(sessionEnd - sessionStart).toFixed(1)}ms | ` +
    `Total server execution: ${(pageEnd - pageStart).toFixed(1)}ms`
  );

  // 2. Render the interactive dashboard client component
  return <DashboardClient user={session.user} />;
}
