import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      // lib/content.ts imports everything in content/ as plain text.
      "*.{md,mdx}": { type: "text" },
    },
  },
  images: {
    // Only our own repos: anyone can host files on raw.githubusercontent.com,
    // and the image optimizer should not process those.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/a3chron/**",
      },
    ],
  },
};

export default nextConfig;
