import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Your Password",
  description: "Recover access to your Vecvici focus workspace. Reset your account password to resume tracking productivity metrics.",
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: "https://vecvici.vercel.app/forgot-password",
  },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
