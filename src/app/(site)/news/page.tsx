import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "News" };

export default async function NewsPage() {
  const { t, L } = await getT();
  const posts = await db.newsPost.findMany({ where: { publishedAt: { not: null } }, orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }], include: { edition: true } });
  const [lead, ...rest] = posts;
  return (
    <>
      <PageHero eyebrow="Culinaire Malaysia" title={t("nav_news")} subtitle="Announcements, competition updates and stories from the kitchen." image="/seed/p29.jpg" />
      <div className="container-x py-16">
        {lead && (
          <Link href={`/news/${lead.slug}`} className="group mb-14 grid gap-8 md:grid-cols-2">
            <div className="relative aspect-[16/10] overflow-hidden"><Image src={lead.cover} alt={lead.coverAlt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" /></div>
            <div className="flex flex-col justify-center">
              <p className="text-xs uppercase tracking-wider text-stone">{fmtDate(lead.publishedAt!)}{lead.edition && ` · CM${lead.edition.year}`}</p>
              <h2 className="mt-3 font-display text-3xl leading-tight group-hover:text-gold-deep sm:text-4xl">{L(lead, "title")}</h2>
              <p className="mt-4 text-stone">{L(lead, "excerpt")}</p>
              <span className="mt-6 text-sm font-semibold text-gold-deep">Read more →</span>
            </div>
          </Link>
        )}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((n) => (
            <Link key={n.id} href={`/news/${n.slug}`} className="group">
              <div className="relative aspect-[16/10] overflow-hidden"><Image src={n.cover} alt={n.coverAlt} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" /></div>
              <p className="mt-4 text-xs uppercase tracking-wider text-stone">{fmtDate(n.publishedAt!)}{n.edition && ` · CM${n.edition.year}`}</p>
              <h3 className="mt-2 font-display text-xl leading-snug group-hover:text-gold-deep">{L(n, "title")}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-stone">{L(n, "excerpt")}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
