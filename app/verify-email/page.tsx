import VerifyEmailForm from "@/components/VerifyEmailForm";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify Email",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

interface VerifyEmailPageProps {
  // In Next.js 15+, searchParams is passed as a Promise that resolves to an object
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  const resolvedParams = await searchParams;
  const email = resolvedParams.email || "";

  return (
    <div className="relative flex-grow flex items-center justify-center py-16 px-4">
      <VerifyEmailForm userEmail={email} />
    </div>
  );
}
