import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { ordinal } from "@/lib/format";
import { IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/ui/Section";
import { MediaFrame } from "@/components/ui/MediaFrame";

export const metadata = { title: "About" };

const PILLARS = [
  ["Craft", "Six disciplines — from plated cuisine and pastry to mixology, coffee and artistic showpieces — each with its own classes and rule books."],
  ["Fair competition", "Every entry is assessed by the jury against the criteria published for its class before registration opens."],
  ["Industry", "Organised by the hotel industry, for hotel and culinary professionals and the students who will follow them."],
];

export default async function AboutPage() {
  const [e, editionsOnline, categories] = await Promise.all([
    getActiveEdition(),
    db.edition.count({ where: { status: { not: "DRAFT" } } }),
    db.category.count({ where: { edition: { status: "ACTIVE" } } }),
  ]);
  const facts = [
    ["1993", "First held"],
    ["Biennial", "Every two years"],
    [e ? ordinal(e.ordinal) : "—", e ? `Edition in ${e.year}` : "Edition"],
    [String(categories), "Disciplines"],
    [String(editionsOnline), "Editions online"],
  ];
  return (
    <>
      <PageHero variant="editorial" eyebrow="Since 1993" title={<>About <em className="italic text-gold-deep">Culinaire</em> Malaysia</>} subtitle="A biennial celebration of culinary craft, organised by the hotel industry for the hotel industry." image={IMG.about} imageAlt="Malaysian dishes served on banana leaf" />

      <Section tone="light">
        <div className="grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <div>
            <p className="eyebrow">Our story</p>
            <h2 className="title-1 mt-6">The proving ground for Malaysian hospitality talent</h2>
            <div className="mt-8 h-px w-16 bg-gold" />
          </div>
          <div className="lead space-y-6 text-ink-soft">
            <p>Culinaire Malaysia was first held in 1993 by Malaysia&apos;s hotel industry to raise culinary standards across hotel kitchens and to give young professionals a stage on which to compete.</p>
            <p>Held every two years, the competition spans {categories} disciplines and brings hotel teams, independent professionals and culinary students together, class by class, in front of a jury.</p>
            <p>For hotels, a Culinaire medal is a mark of kitchen excellence; for competitors, it is often the first step of a career.</p>
          </div>
        </div>
      </Section>

      <section className="tone-charcoal">
        <div className="container-x grid grid-cols-2 divide-white/10 sm:grid-cols-3 md:divide-x lg:grid-cols-5">
          {facts.map(([v, k]) => (
            <div key={k} className="py-10 md:px-8 md:first:pl-0">
              <p className="numeral text-4xl text-ivory">{v}</p>
              <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-light/85">{k}</p>
            </div>
          ))}
        </div>
      </section>

      <Section tone="cream">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <MediaFrame src={IMG.intro} alt="A chef's hands finishing plates at the pass" aspect="aspect-[4/5]" sizes="(min-width:1024px) 40vw, 100vw" />
          <div className="flex flex-col justify-center">
            <p className="eyebrow">What we stand for</p>
            <ol className="mt-8 divide-y divide-line-strong/60 border-y border-line-strong/60">
              {PILLARS.map(([k, v], i) => (
                <li key={k} className="grid gap-4 py-8 sm:grid-cols-[60px_1fr]">
                  <span className="font-mono text-xs text-gold-deep">0{i + 1}</span>
                  <div><h3 className="title-3">{k}</h3><p className="mt-3 text-stone">{v}</p></div>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/committee" className="btn-dark">Organising committee <ArrowRight size={14} /></Link>
              <Link href="/editions" className="btn-outline">Past editions</Link>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
