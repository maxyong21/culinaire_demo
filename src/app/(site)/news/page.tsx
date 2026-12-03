import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";
import { MediaFrame } from "@/components/ui/MediaFrame";

export const metadata = { title: "News" };

export default async function NewsPage() {
  const { t, L } = await getT();
  const posts = await db.newsPost.findMany({ where: { publishedAt: { not: null } }, orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }], include: { edition: true } });
  const [lead, ...rest] = posts;
  return (
    <>
      <PageHero variant="minimal" eyebrow="Journal" title={t("nav_news")} subtitle="Announcements, competition updates and stories from the kitchen." />
      <div className="container-x py-14 lg:py-20">
        {lead && (
          <Link href={`/news/${lead.slug}`} className="group mb-20 grid items-center gap-10 border-b border-line pb-20 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
            <MediaFrame src={lead.cover} alt={lead.coverAlt} aspect="aspect-[16/10]" priority zoom sizes="(min-width:1024px) 55vw, 100vw" />
            <div>
              <p className="caption">{lead.isPinned ? "Featured · " : ""}{fmtDate(lead.publishedAt!)}{lead.edition && ` · CM${lead.edition.year}`}</p>
              <h2 className="title-1 mt-5 transition group-hover:text-gold-deep">{L(lead, "title")}</h2>
              <p className="lead mt-5 text-stone">{L(lead, "excerpt")}</p>
              <span className="btn-link mt-8">Read the story <ArrowRight size={13} /></span>
            </div>
          </Link>
        )}
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((n) => (
            <Link key={n.id} href={`/news/${n.slug}`} className="group">
              <MediaFrame src={n.cover} alt={n.coverAlt} aspect="aspect-[3/2]" zoom sizes="(min-width:1024px) 33vw, 50vw" />
              <p className="caption mt-6">{fmtDate(n.publishedAt!)}{n.edition && ` · CM${n.edition.year}`}</p>
              <h3 className="title-3 mt-3 transition group-hover:text-gold-deep">{L(n, "title")}</h3>
              <p className="mt-3 line-clamp-2 text-sm text-stone">{L(n, "excerpt")}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}
