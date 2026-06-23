import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import GroupDetailClient from "./GroupDetailClient";
import { Loader2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Group Workspace",
  robots: {
    index: false,
    follow: false,
  },
};

export const unstable_instant = false;

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function GroupDetailPage({ params }: PageProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/signin");
  }

  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 text-accent animate-spin" />
          <span className="text-xs text-muted-foreground">Loading workspace...</span>
        </div>
      }
    >
      <GroupDetailClient groupId={id} />
    </Suspense>
  );
}
