import type { MetadataRoute } from "next";

export const dynamic = "force-static";

// Demo build: keep out of search engines.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
