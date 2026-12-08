import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build a minimal self-contained server in .next/standalone (used by the Dockerfile)
  output: "standalone",
};

export default nextConfig;
