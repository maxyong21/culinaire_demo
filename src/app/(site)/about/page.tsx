import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "About" };

const TIMELINE = [
  ["1993", "First Culinaire Malaysia held in Kuala Lumpur with 120 competitors."],
  ["2001", "Pastry & Bakery becomes a stand-alone discipline."],
  ["2009", "International WACS-accredited jury introduced."],
  ["2015", "Mixology and Coffee Connoisseur challenges added."],
  ["2023", "Return after the pandemic hiatus — “Rediscovering Roots”."],
  ["2025", "Record 16th edition at MITEC with 900+ competitors."],
  ["2027", "Online registration and a fully digital competitor journey."],
];

export default async function AboutPage() {
  const editions = await db.edition.count({ where: { status: { not: "DRAFT" } } });
  return (
    <>
      <PageHero eyebrow="Since 1993" title="About Culinaire Malaysia" subtitle="A biennial celebration of culinary craft, organised by the hotel industry for the hotel industry." image="/seed/p16.jpg" />
      <div className="container-x grid gap-14 py-16 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Our story</p>
          <h2 className="h-display mt-3 text-4xl">The proving ground for Malaysian hospitality talent</h2>
          <div className="gold-rule mt-5" />
          <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
            <p>Culinaire Malaysia was founded in 1993 by the national hotel industry association to raise culinary standards across Malaysian hotels and to give young professionals a stage to compete against the best.</p>
            <p>Held every two years, the competition now spans six disciplines — Culinary Arts, Pastry &amp; Bakery, Live Cooking, Mixology, Coffee and Artistic Displays — judged by an international jury to World Association of Chefs&apos; Societies guidelines.</p>
            <p>For hotels, a Culinaire medal is a mark of kitchen excellence. For competitors, it is often the first step to an international career.</p>
          </div>
          <div className="mt-8 flex gap-3"><Link href="/committee" className="btn-dark">Organising committee</Link><Link href="/editions" className="btn-outline">{editions} editions online</Link></div>
        </div>
        <div className="relative aspect-[4/5]"><Image src="/seed/p01.jpg" alt="Chefs collaborating in a hotel kitchen" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
      </div>
      <section className="bg-ink py-16 text-white">
        <div className="container-x">
          <h2 className="h-display mb-10 text-4xl">Milestones</h2>
          <ol className="grid gap-6 border-l border-gold/40 pl-6 md:grid-cols-7 md:border-l-0 md:border-t md:pl-0 md:pt-6">
            {TIMELINE.map(([y, t]) => (
              <li key={y}><p className="font-display text-3xl text-gold-light">{y}</p><p className="mt-2 text-sm text-white/70">{t}</p></li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
