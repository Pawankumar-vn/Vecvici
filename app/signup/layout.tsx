import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Your Focus Workspace",
  description: "Sign up to Vecvici. Track deep work sessions, view analytics, complete study streaks, and build habits with quiet accountability.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://vecvici.vercel.app/signup",
  },
};

export default function SignUpLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
