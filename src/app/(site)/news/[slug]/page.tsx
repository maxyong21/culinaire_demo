import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.newsPost.findUnique({ where: { slug } });
  return p ? { title: p.titleEn, description: p.excerptEn, openGraph: { images: [p.cover] } } : {};
}

/** Very small allow-list sanitiser for admin-authored HTML (demo). Production: use sanitize-html / DOMPurify. */
function sanitize(html: string) {
  return html.replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "").replace(/\son\w+="[^"]*"/gi, "").replace(/javascript:/gi, "");
}

export default async function NewsDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { L } = await getT();
  const p = await db.newsPost.findUnique({ where: { slug }, include: { edition: true } });
  if (!p || !p.publishedAt) notFound();
  return (
    <article>
      <div className="container-x max-w-3xl! pt-12">
        <Link href="/news" className="inline-flex items-center gap-1 text-sm text-stone hover:text-ink"><ChevronLeft size={16} /> All news</Link>
        <p className="mt-8 text-xs uppercase tracking-wider text-gold-deep">{fmtDate(p.publishedAt)}{p.edition && ` · CM${p.edition.year}`}</p>
        <h1 className="h-display mt-3 text-4xl leading-tight sm:text-5xl">{L(p, "title")}</h1>
        <p className="mt-4 text-lg text-stone">{L(p, "excerpt")}</p>
      </div>
      <div className="container-x mt-10 max-w-5xl!">
        <div className="relative aspect-[16/8]"><Image src={p.cover} alt={p.coverAlt} fill priority sizes="100vw" className="object-cover" /></div>
      </div>
      <div className="container-x prose-news max-w-3xl! py-12" dangerouslySetInnerHTML={{ __html: sanitize(L(p, "body")) }} />
    </article>
  );
}
