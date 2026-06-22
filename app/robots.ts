import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard/",
        "/profile/",
        "/groups/",
        "/leaderboard/",
        "/verify-email",
        "/reset-password",
      ],
    },
    sitemap: "https://vecvici.vercel.app/sitemap.xml",
  };
}
