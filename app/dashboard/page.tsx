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
  // 1. Retrieve the session on the server side
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // If no session exists, redirect to login page (double protection alongside middleware)
  if (!session) {
    redirect("/signin");
  }

  // Redirect to verify-email if user's email is not verified
  if (!session.user.emailVerified) {
    redirect(`/verify-email?email=${encodeURIComponent(session.user.email)}`);
  }

  // 2. Render the interactive dashboard client component
  return <DashboardClient user={session.user} />;
}
