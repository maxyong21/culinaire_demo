"use client";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { publishedNews, editionYear } from "@/lib/demo/queries";
import { fmtDate } from "@/lib/format";

/** Very small allow-list sanitiser for admin-authored HTML (demo). */
function sanitize(html: string) {
  return html.replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "").replace(/\son\w+="[^"]*"/gi, "").replace(/javascript:/gi, "");
}

export default function NewsDetail() {
  const slug = useSearchParams().get("slug");
  const { L, db } = useApp();
  const raw = db.news.find((n) => n.slug === slug && n.publishedAt);
  if (!raw) return <div className="container-x py-28 text-center"><h1 className="title-1">Article not found</h1><Link href="/news" className="btn-dark mt-8">All news</Link></div>;
  const p = { ...raw, publishedAt: raw.publishedAt!, edition: raw.editionId ? { year: editionYear(db, raw.editionId) } : null };
  const more = publishedNews(db).filter((n) => n.id !== p.id).slice(0, 3);
  return (
    <article>
      <header className="bg-ivory">
        <div className="container-narrow pt-12 sm:pt-16">
          <Link href="/news" className="btn-link"><ArrowLeft size={13} /> Journal</Link>
          <p className="caption mt-12">{fmtDate(p.publishedAt, { day: "numeric", month: "long", year: "numeric" })}{p.edition && ` · CM${p.edition.year}`}</p>
          <h1 className="display mt-5">{L(p, "title")}</h1>
          <p className="lead mt-6 text-stone">{L(p, "excerpt")}</p>
        </div>
        <div className="container-x mt-12 max-w-6xl!">
          <div className="relative aspect-[16/8] overflow-hidden bg-charcoal"><Image src={p.cover} alt={p.coverAlt} fill priority sizes="100vw" className="img-warm object-cover" /></div>
        </div>
      </header>
      <div className="container-narrow prose-news py-14 sm:py-20" dangerouslySetInnerHTML={{ __html: sanitize(L(p, "body")) }} />
      {more.length > 0 && (
        <aside className="border-t border-line bg-white">
          <div className="container-x py-16">
            <p className="eyebrow mb-8">Continue reading</p>
            <div className="grid gap-8 md:grid-cols-3">
              {more.map((n) => (
                <Link key={n.id} href={`/news/article/?slug=${n.slug}`} className="group border-t border-line pt-5">
                  <p className="caption">{fmtDate(n.publishedAt!)}</p>
                  <h2 className="mt-3 font-display text-xl leading-snug transition group-hover:text-gold-deep">{L(n, "title")}</h2>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      )}
    </article>
  );
}
