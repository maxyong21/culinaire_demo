import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { SPONSOR_TIERS, TIER_LABEL } from "@/lib/constants";
import { IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";
import { SponsorLogo } from "@/components/site/SponsorLogo";
import { cn } from "@/lib/format";

export const metadata = { title: "Sponsors & Partners" };

export default async function SponsorsPage() {
  const e = await getActiveEdition();
  if (!e) return null;
  const sp = await db.editionSponsor.findMany({ where: { editionId: e.id }, include: { sponsor: true }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHero eyebrow={`CM${e.year} · ${sp.length} partners`} title="Sponsors & Partners" subtitle="Culinaire Malaysia is made possible by partners who invest in the future of Malaysian hospitality." image={IMG.sponsors} />
      <div className="container-x py-16 lg:py-24">
        {SPONSOR_TIERS.map((tier) => {
          const list = sp.filter((s) => s.tier === tier);
          if (!list.length) return null;
          const big = tier === "TITLE" || tier === "PLATINUM";
          return (
            <section key={tier} className="mb-16" aria-labelledby={`tier-${tier}`}>
              <h2 id={`tier-${tier}`} className="mb-6 flex items-center gap-5">
                <span className="eyebrow whitespace-nowrap">{TIER_LABEL[tier]}</span>
                <span className="h-px flex-1 bg-line" />
                <span className="font-mono text-[11px] text-stone">{String(list.length).padStart(2, "0")}</span>
              </h2>
              <div className={cn("grid border-l border-t border-line", big ? "sm:grid-cols-2" : tier === "GOLD" ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6")}>
                {list.map((s) => (
                  <a key={s.sponsorId} href={s.sponsor.website} target="_blank" rel="noopener noreferrer" className={cn("flex items-center justify-center border-b border-r border-line bg-white transition hover:bg-ivory", big ? "py-10" : "py-5")}>
                    <SponsorLogo {...s.sponsor} size={big ? "lg" : tier === "GOLD" ? "md" : "sm"} />
                  </a>
                ))}
              </div>
            </section>
          );
        })}
        <div className="tone-dark mt-8 grid items-center gap-8 p-10 md:grid-cols-[1fr_auto] md:p-14">
          <div>
            <p className="eyebrow-light">Partnership</p>
            <h2 className="title-1 mt-4">Become a CM{e.year} partner</h2>
            <p className="mt-4 max-w-xl text-ivory/65">Reach Malaysia&apos;s hotel food &amp; beverage decision-makers. Title, Platinum, Gold and Silver packages available.</p>
          </div>
          <Link href="/contact" className="btn-gold">Request the partnership deck <ArrowRight size={14} /></Link>
        </div>
      </div>
    </>
  );
}
