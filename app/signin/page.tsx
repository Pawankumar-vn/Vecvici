import SignInForm from "@/components/SignInForm";

export const unstable_instant = false;

interface SignInPageProps {
  // In Next.js 15+, searchParams is passed as a Promise that resolves to an object
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const resolvedParams = await searchParams;
  const callbackUrl = resolvedParams.callbackUrl || "/dashboard";
  
  return <SignInForm callbackUrl={callbackUrl} />;
}
