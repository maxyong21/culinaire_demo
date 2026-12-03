"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { fmtRange, ordinal } from "@/lib/format";
import { IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";

const CARD_IMG = [IMG.hero, IMG.heritage, IMG.editions];

export default function EditionsPage() {
  const { db } = useApp();
  const editions = sortBy(db.editions.filter((e) => e.status !== "DRAFT"), (e) => e.year, -1).map((e) => ({ ...e, _count: { results: db.results.filter((r) => r.editionId === e.id).length } }));
  return (
    <>
      <PageHero variant="minimal" eyebrow="Archive · since 1993" title="Editions" subtitle="Every Culinaire Malaysia online — results, winners, galleries and partners." />
      <div className="container-x py-14 lg:py-20">
        <div className="space-y-5">
          {editions.map((e, i) => (
            <Link key={e.id} href={e.status === "ACTIVE" ? "/" : `/editions/${e.year}`} className="group relative grid min-h-[300px] overflow-hidden bg-charcoal-deep text-ivory md:grid-cols-[1fr_1.1fr]">
              <div className="relative z-10 flex flex-col justify-between p-8 sm:p-10">
                <div className="flex items-center gap-3">
                  <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-light">{ordinal(e.ordinal)} edition</span>
                  {e.status === "ACTIVE" && <span className="border border-[#7fb08f]/50 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#a9cfb5]">Upcoming · registration open</span>}
                </div>
                <div>
                  <p className="numeral text-[5.5rem] leading-none text-ivory sm:text-[7rem]">{e.year}</p>
                  <p className="mt-4 font-display text-xl italic text-ivory/80">“{e.theme}”</p>
                  <p className="mt-2 text-sm text-ivory/55">{fmtRange(e.startDate, e.endDate)} · {e.venueName}</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] transition-all group-hover:gap-3 group-hover:text-gold-light">
                  {e.status === "ACTIVE" ? "Go to current edition" : `${e._count.results} results · gallery · partners`} <ArrowRight size={12} />
                </span>
              </div>
              <div className="relative min-h-[220px]">
                <Image src={CARD_IMG[i % CARD_IMG.length]} alt="" fill sizes="(min-width:768px) 55vw, 100vw" className="img-cine object-cover opacity-80 transition duration-[1.4s] ease-out group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-r from-charcoal-deep via-charcoal-deep/20 to-transparent" />
              </div>
            </Link>
          ))}
          <div className="grid border border-dashed border-line-strong p-8 sm:grid-cols-[200px_1fr] sm:p-10">
            <p className="numeral text-4xl text-stone">1993 – 2021</p>
            <p className="mt-3 max-w-xl text-sm text-stone sm:mt-0">Earlier editions are being digitised from the association&apos;s archives and will be added here as part of Phase 2 (legacy data import).</p>
          </div>
        </div>
      </div>
    </>
  );
}
