import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Focus Groups",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GroupsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
