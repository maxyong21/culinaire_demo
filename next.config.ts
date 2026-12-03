import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // proof-of-payment uploads go through a server action (2 MB limit enforced in code)
    serverActions: { bodySizeLimit: "3mb" },
  },
};

export default nextConfig;
