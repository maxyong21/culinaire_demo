import Link from "next/link";
import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { SPONSOR_TIERS, TIER_LABEL } from "@/lib/constants";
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
      <PageHero eyebrow={`CM${e.year}`} title="Sponsors & Partners" subtitle="Culinaire Malaysia is made possible by partners who invest in the future of Malaysian hospitality." image="/seed/p18.jpg" />
      <div className="container-x py-16">
        {SPONSOR_TIERS.map((tier) => {
          const list = sp.filter((s) => s.tier === tier);
          if (!list.length) return null;
          const big = tier === "TITLE" || tier === "PLATINUM";
          return (
            <section key={tier} className="mb-14" aria-labelledby={`tier-${tier}`}>
              <h2 id={`tier-${tier}`} className="mb-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.25em] text-gold-deep">
                {TIER_LABEL[tier]} <span className="h-px flex-1 bg-sand" />
              </h2>
              <div className={cn("grid gap-4", big ? "sm:grid-cols-2" : tier === "GOLD" ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6")}>
                {list.map((s) => (
                  <a key={s.sponsorId} href={s.sponsor.website} target="_blank" rel="noopener noreferrer" className="card flex items-center justify-center p-4 transition hover:border-gold">
                    <SponsorLogo {...s.sponsor} size={big ? "lg" : tier === "GOLD" ? "md" : "sm"} />
                  </a>
                ))}
              </div>
            </section>
          );
        })}
        <div className="mt-8 bg-cream p-8 text-center">
          <h2 className="font-display text-2xl">Become a CM{e.year} partner</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-stone">Reach Malaysia&apos;s top hotel F&amp;B decision-makers. Title, Platinum, Gold and Silver packages available.</p>
          <Link href="/contact" className="btn-dark mt-5">Request sponsorship deck</Link>
        </div>
      </div>
    </>
  );
}
