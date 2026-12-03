"use client";
import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { byId, categoriesOf, sortBy, sponsorsOf } from "@/lib/demo/queries";
import { fmtRange, ordinal, cn } from "@/lib/format";
import { TIER_LABEL, SPONSOR_TIERS } from "@/lib/constants";
import { PageHero } from "@/components/site/PageHero";
import { AwardBadge } from "@/components/ui/Badge";
import { SponsorLogo } from "@/components/site/SponsorLogo";
import { Gallery } from "@/components/site/Gallery";
import { Section } from "@/components/ui/Section";
import { Heading } from "@/components/ui/Heading";

export function EditionView({ year }: { year: number }) {
  const sp = { cat: useSearchParams().get("cat") ?? undefined };
  const { L, db } = useApp();
  const e = db.editions.find((x) => x.year === year);
  if (!e || e.status === "DRAFT") return <div className="container-x py-28 text-center"><h1 className="title-1">Edition not found</h1><Link href="/editions" className="btn-dark mt-8">All editions</Link></div>;
  const categories = categoriesOf(db, e.id);
  const results = db.results
    .filter((r) => r.editionId === e.id && r.published && ["GOLD", "SILVER", "BRONZE"].includes(r.award))
    .map((r) => { const cls = byId(db.classes, r.classId)!; return { ...r, class: { ...cls, category: byId(db.categories, cls.categoryId)! } }; })
    .sort((a, b) => a.class.code.localeCompare(b.class.code) || (b.score ?? 0) - (a.score ?? 0));
  const albums = db.albums.filter((a) => a.editionId === e.id).map((a) => ({ ...a, images: sortBy(db.images.filter((i) => i.albumId === a.id), (i) => i.sortOrder) }));
  const sponsors = sponsorsOf(db, e.id);
  const judges = db.editionJudges.filter((j) => j.editionId === e.id).length;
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
      <PageHero eyebrow={`${ordinal(e.ordinal)} edition · Archive`} title={<>Culinaire Malaysia <em className="font-normal italic text-gold-light">{e.year}</em></>} subtitle={`“${e.theme}” · ${fmtRange(e.startDate, e.endDate)} · ${e.venueName}`} image={e.heroImage}>
        <nav className="mt-10 flex flex-wrap gap-2" aria-label="Sections">
          {[["#results", "Results"], ["#gallery", "Gallery"], ["#sponsors", "Partners"]].map(([h, l]) => <a key={h} href={h} className="btn-ghost-light btn-sm">{l}</a>)}
        </nav>
      </PageHero>

      <section className="tone-charcoal">
        <div className="container-x grid grid-cols-2 divide-white/10 md:grid-cols-4 md:divide-x">
          {[["Most gold medals", champion ? champion[0] : "—"], ["Gold medals", String(results.filter((r) => r.award === "GOLD").length)], ["Medals awarded", String(results.length)], ["Judges", String(judges)]].map(([k, v], i) => (
            <div key={k} className="py-8 md:px-8 md:first:pl-0">
              <p className={cn(i === 0 ? "font-display text-xl leading-snug sm:text-2xl" : "numeral text-4xl", "text-ivory")}>{v}</p>
              <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-light/85">{k}</p>
            </div>
          ))}
        </div>
      </section>

      <Section tone="light" id="results">
        <Heading index="01" eyebrow={`CM${e.year}`} title="Results" action={<Link href={`/hall-of-fame?year=${e.year}`} className="btn-link link-u">Search in Hall of Fame <ArrowRight size={13} /></Link>} />
        <div className="mb-10 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
          {categories.map((c) => (
            <Link key={c.id} href={`?cat=${c.code}#results`} scroll={false} role="tab" aria-selected={c.code === activeCat} className={c.code === activeCat ? "-mb-px whitespace-nowrap border-b-2 border-ink px-4 py-3.5 text-sm font-semibold" : "whitespace-nowrap px-4 py-3.5 text-sm text-stone hover:text-ink"}>{L(c, "name")}</Link>
          ))}
        </div>
        <div className="grid gap-px border border-line bg-line md:grid-cols-2">
          {[...byClass.entries()].map(([code, rs]) => (
            <div key={code} className="bg-white p-7">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="title-3">{rs[0].class.nameEn}</h3>
                <span className="font-mono text-[11px] text-gold-deep">{code}</span>
              </div>
              <ul className="mt-5 divide-y divide-line/70">
                {rs.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-center gap-4 py-3 text-sm">
                    <AwardBadge award={r.award} />
                    <span className="flex-1"><span className="font-medium">{r.winnerName}</span>{r.isBestInClass && <Star size={11} className="ml-1.5 inline fill-gold text-gold" aria-label="Best in class" />}<span className="block text-xs text-stone">{r.organizationName}</span></span>
                    <span className="font-mono text-xs tabular-nums text-stone">{r.score?.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="dark" id="gallery">
        <Heading dark index="02" eyebrow={`CM${e.year}`} title="Gallery" />
        {albums.map((a) => (
          <div key={a.id} className="mb-16 last:mb-0">
            <p className="eyebrow-light mb-6">{a.title}</p>
            <Gallery images={a.images.map((i) => ({ url: i.url, alt: i.alt }))} />
          </div>
        ))}
      </Section>

      <Section tone="light" id="sponsors">
        <Heading index="03" eyebrow={`CM${e.year}`} title="Partners" />
        {SPONSOR_TIERS.map((tier) => {
          const list = sponsors.filter((s) => s.tier === tier);
          if (!list.length) return null;
          return (
            <div key={tier} className="mb-10 grid gap-4 border-t border-line pt-6 md:grid-cols-[220px_1fr]">
              <p className="caption pt-4">{TIER_LABEL[tier]}</p>
              <div className="flex flex-wrap">{list.map((s) => <SponsorLogo key={s.sponsorId} {...s.sponsor} size="sm" />)}</div>
            </div>
          );
        })}
      </Section>
    </>
  );
}
