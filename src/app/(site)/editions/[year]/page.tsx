import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Star } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { fmtRange, ordinal } from "@/lib/format";
import { TIER_LABEL, SPONSOR_TIERS } from "@/lib/constants";
import { PageHero } from "@/components/site/PageHero";
import { AwardBadge } from "@/components/ui/Badge";
import { SponsorLogo } from "@/components/site/SponsorLogo";
import { Gallery } from "@/components/site/Gallery";

export async function generateMetadata({ params }: { params: Promise<{ year: string }> }) {
  const { year } = await params;
  return { title: `CM${year} Results & Gallery` };
}

export default async function EditionArchive({ params, searchParams }: { params: Promise<{ year: string }>; searchParams: Promise<{ cat?: string }> }) {
  const [{ year }, sp] = await Promise.all([params, searchParams]);
  const { L } = await getT();
  const e = await db.edition.findUnique({ where: { year: Number(year) } });
  if (!e || e.status === "DRAFT") notFound();
  if (e.status === "ACTIVE") redirect("/");
  const [categories, results, albums, sponsors, judges] = await Promise.all([
    db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" } }),
    db.result.findMany({ where: { editionId: e.id, published: true, award: { in: ["GOLD", "SILVER", "BRONZE"] } }, include: { class: { include: { category: true } } }, orderBy: [{ class: { code: "asc" } }, { score: "desc" }] }),
    db.galleryAlbum.findMany({ where: { editionId: e.id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    db.editionSponsor.findMany({ where: { editionId: e.id }, include: { sponsor: true }, orderBy: { sortOrder: "asc" } }),
    db.editionJudge.count({ where: { editionId: e.id } }),
  ]);
  const activeCat = sp.cat ?? categories[0]?.code;
  const byClass = new Map<string, typeof results>();
  for (const r of results.filter((r) => r.class.category.code === activeCat)) {
    const k = r.class.code;
    byClass.set(k, [...(byClass.get(k) ?? []), r]);
  }
  const golds: Record<string, number> = {};
  for (const r of results) if (r.award === "GOLD") golds[r.organizationName] = (golds[r.organizationName] ?? 0) + 1;
  const champion = Object.entries(golds).sort((a, b) => b[1] - a[1])[0];

  return (
    <>
      <PageHero eyebrow={`${ordinal(e.ordinal)} edition · Archive`} title={`Culinaire Malaysia ${e.year}`} subtitle={`“${e.theme}” · ${fmtRange(e.startDate, e.endDate)} · ${e.venueName}`} image={e.heroImage}>
        <nav className="mt-8 flex flex-wrap gap-2 text-sm" aria-label="Sections">
          {[["#results", "Results"], ["#gallery", "Gallery"], ["#sponsors", "Sponsors"]].map(([h, l]) => <a key={h} href={h} className="btn-ghost-light px-4! py-2!">{l}</a>)}
        </nav>
      </PageHero>

      <section className="border-b border-sand bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[["Overall champion", champion ? champion[0] : "—"], ["Gold medals", String(results.filter((r) => r.award === "GOLD").length)], ["Medals awarded", String(results.length)], ["Judges", String(judges)]].map(([k, v]) => (
            <div key={k}><p className="text-xs uppercase tracking-wider text-stone">{k}</p><p className="mt-1 font-display text-2xl leading-tight">{v}</p></div>
          ))}
        </div>
      </section>

      <section id="results" className="container-x scroll-mt-24 py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="h-display text-4xl">Results</h2>
          <Link href={`/hall-of-fame?year=${e.year}`} className="text-sm font-semibold text-gold-deep">Search in Hall of Fame →</Link>
        </div>
        <div className="mb-8 flex gap-2 overflow-x-auto border-b border-sand" role="tablist">
          {categories.map((c) => (
            <Link key={c.id} href={`?cat=${c.code}#results`} scroll={false} role="tab" aria-selected={c.code === activeCat} className={c.code === activeCat ? "-mb-px whitespace-nowrap border-b-2 border-ink px-4 py-3 text-sm font-semibold" : "whitespace-nowrap px-4 py-3 text-sm text-stone hover:text-ink"}>{L(c, "name")}</Link>
          ))}
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {[...byClass.entries()].map(([code, rs]) => (
            <div key={code} className="card p-5">
              <p className="font-mono text-xs text-gold-deep">{code}</p>
              <h3 className="font-display text-xl">{rs[0].class.nameEn}</h3>
              <ul className="mt-4 space-y-2.5">
                {rs.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-center gap-3 text-sm">
                    <AwardBadge award={r.award} />
                    <span className="flex-1"><span className="font-medium">{r.winnerName}</span>{r.isBestInClass && <Star size={12} className="ml-1 inline fill-gold text-gold" aria-label="Best in class" />}<span className="block text-xs text-stone">{r.organizationName}</span></span>
                    <span className="tabular-nums text-xs text-stone">{r.score?.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="gallery" className="scroll-mt-24 bg-cream py-16">
        <div className="container-x">
          <h2 className="h-display mb-8 text-4xl">Gallery</h2>
          {albums.map((a) => (
            <div key={a.id} className="mb-12">
              <h3 className="mb-4 font-display text-2xl">{a.title}</h3>
              <Gallery images={a.images.map((i) => ({ url: i.url, alt: i.alt }))} />
            </div>
          ))}
        </div>
      </section>

      <section id="sponsors" className="container-x scroll-mt-24 py-16">
        <h2 className="h-display mb-8 text-4xl">CM{e.year} Partners</h2>
        {SPONSOR_TIERS.map((tier) => {
          const list = sponsors.filter((s) => s.tier === tier);
          if (!list.length) return null;
          return (
            <div key={tier} className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-stone">{TIER_LABEL[tier]}</p>
              <div className="flex flex-wrap gap-2">{list.map((s) => <div key={s.sponsorId} className="card"><SponsorLogo {...s.sponsor} size="sm" /></div>)}</div>
            </div>
          );
        })}
      </section>
    </>
  );
}
