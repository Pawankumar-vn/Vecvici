import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  experimental: {
    instantNavigationDevToolsToggle: false,
    preloadEntriesOnStart: false,
    turbopackFileSystemCacheForDev: true,
  },
};

export default nextConfig;
