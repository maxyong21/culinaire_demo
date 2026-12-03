import type { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [editions, news, classes] = await Promise.all([
    db.edition.findMany({ where: { status: "ARCHIVED" } }),
    db.newsPost.findMany({ where: { publishedAt: { not: null } } }),
    db.competitionClass.findMany({ where: { edition: { status: "ACTIVE" } }, select: { code: true } }),
  ]);
  const pages = ["", "/about", "/competition", "/schedule", "/judges", "/committee", "/sponsors", "/news", "/hall-of-fame", "/editions", "/tickets", "/rules", "/contact"];
  return [
    ...pages.map((p) => ({ url: base + p })),
    ...editions.map((e) => ({ url: `${base}/editions/${e.year}` })),
    ...news.map((n) => ({ url: `${base}/news/${n.slug}`, lastModified: n.publishedAt! })),
    ...classes.map((c) => ({ url: `${base}/competition/class/${c.code}` })),
  ];
}
