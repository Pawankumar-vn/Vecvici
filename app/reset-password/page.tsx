import ResetPasswordClient from "@/components/ResetPasswordClient";
import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const resolvedParams = await searchParams;
  const token = resolvedParams.token || "";

  if (!token) {
    redirect("/signin");
  }

  return (
    <div className="relative flex-grow flex items-center justify-center py-20 px-4">
      <ResetPasswordClient token={token} />
    </div>
  );
}
