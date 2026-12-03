import type { NextConfig } from "next";

// Static export for GitHub Pages. In CI the site is served from /<repo-name>, set via NEXT_PUBLIC_BASE_PATH.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { loader: "custom", loaderFile: "./src/lib/imageLoader.ts" },
};

export default nextConfig;
