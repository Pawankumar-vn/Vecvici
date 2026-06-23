import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import BorderFrame from "@/components/BorderFrame";
import { Suspense } from "react";
import { TimerProvider } from "@/components/TimerProvider";
import LiveFocusActivity from "@/components/LiveFocusActivity";
import { GoogleAnalytics } from "@next/third-parties/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#111113",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://vecvici.vercel.app"),
  title: {
    default: "Vecvici - Professional Focus Timer & Productivity Workspace",
    template: "%s | Vecvici - Focus Workspace",
  },
  description: "Eliminate distractions and refine your focus with Vecvici. Track deep work focus sessions, analyze productivity metrics, build streaks, and work with quiet accountability.",
  applicationName: "Vecvici",
  authors: [{ name: "Vecvici Team" }],
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  creator: "Vecvici",
  publisher: "Vecvici",
  keywords: [
    "focus timer",
    "pomodoro timer",
    "study timer",
    "deep work",
    "focus sessions",
    "productivity tracker",
    "study streak",
    "silent productivity",
    "productivity telemetry",
    "time blocking"
  ],
  icons: {
    icon: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://vecvici.vercel.app",
    title: "Vecvici - Professional Focus Timer & Productivity Workspace",
    description: "Eliminate distractions and refine your focus with Vecvici. Track deep work focus sessions, analyze productivity metrics, build streaks, and work with quiet accountability.",
    siteName: "Vecvici",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Vecvici - Refine your Focus, Measure execution",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vecvici - Professional Focus Timer & Productivity Workspace",
    description: "Eliminate distractions and refine your focus with Vecvici. Track deep work focus sessions, analyze productivity metrics, build streaks, and work with quiet accountability.",
    creator: "@vecvici",
    images: ["/og-image.png"],
  },
  verification: {
    google: "xEsrA1VUu53zJnxYu6syMKY0HChmTFq4sCm6YyLpESY",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-screen bg-[#111113] text-foreground selection:bg-accent/20 selection:text-accent font-sans antialiased flex flex-col relative">
        {/* OUTER VISUAL FRAME BORDER */}
        <BorderFrame />

        {/* VIEWPORT MARGIN BLOCKERS (To hide content scrolling outside the border frame) */}
        <div className="fixed top-0 left-0 right-0 h-6 bg-[#111113] z-50 pointer-events-none" />
        <div className="fixed bottom-0 left-0 right-0 h-6 bg-[#111113] z-50 pointer-events-none" />
        <div className="fixed top-0 bottom-0 left-0 w-6 bg-[#111113] z-50 pointer-events-none" />
        <div className="fixed top-0 bottom-0 right-0 w-6 bg-[#111113] z-50 pointer-events-none" />

        {/* FIXED NAVBAR CONTAINER */}
        <header className="fixed top-6 left-6 right-6 z-40 bg-[#111113] pt-4 pb-3 px-4 transition-all duration-300">
          <div className="max-w-[1380px] mx-auto relative flex items-center justify-center">
            <div className="w-full max-w-[1080px]">
              <Suspense fallback={
                <div className="w-full">
                  <div className="h-10 max-w-[1080px] mx-auto rounded-xl border border-white/10 bg-[#161619]/60 px-6 py-2.5 animate-pulse" />
                </div>
              }>
                <Navbar />
              </Suspense>
            </div>
          </div>
          <div className="absolute right-12 top-1/2 -translate-y-1/2 hidden xl:block">
            <LiveFocusActivity />
          </div>
        </header>

        {/* SAFE ZONE MAIN CONTENT */}
        <main className="w-full flex-1 flex justify-center items-start pt-[104px] pb-12 px-8 md:px-12 relative z-10">
          <div className="w-full max-w-[1380px]">
            <TimerProvider>
              {children}
            </TimerProvider>
          </div>
        </main>
        <Analytics />
      </body>
      <GoogleAnalytics gaId="G-56YBYW2CBS" />
    </html>
  );
}
