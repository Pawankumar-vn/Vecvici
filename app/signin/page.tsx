import SignInForm from "@/components/SignInForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In to Your Focus Space",
  description: "Sign in to Vecvici to access your focus dashboard, review session analytics, and join study groups.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://vecvici.vercel.app/signin",
  },
};

export const unstable_instant = false;

interface SignInPageProps {
  // In Next.js 15+, searchParams is passed as a Promise that resolves to an object
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const resolvedParams = await searchParams;
  const callbackUrl = resolvedParams.callbackUrl || "/dashboard";
  const initialError = resolvedParams.error;

  return <SignInForm callbackUrl={callbackUrl} initialError={initialError} />;
}
