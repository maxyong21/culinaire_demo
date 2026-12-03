import type { MetadataRoute } from "next";

// Demo build: disallow indexing. In production switch to allow + sitemap.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
