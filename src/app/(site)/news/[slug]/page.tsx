import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
  const more = await db.newsPost.findMany({ where: { publishedAt: { not: null }, NOT: { id: p.id } }, orderBy: { publishedAt: "desc" }, take: 3 });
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
                <Link key={n.id} href={`/news/${n.slug}`} className="group border-t border-line pt-5">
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
