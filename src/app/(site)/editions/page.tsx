import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { fmtRange, ordinal } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";
import { Badge } from "@/components/ui/Badge";

export const metadata = { title: "Past Editions" };

export default async function EditionsPage() {
  const editions = await db.edition.findMany({ where: { status: { not: "DRAFT" } }, orderBy: { year: "desc" }, include: { _count: { select: { results: true } } } });
  return (
    <>
      <PageHero eyebrow="Archive" title="Editions" subtitle="Every Culinaire Malaysia since 1993 — results, winners, galleries and partners." image="/seed/p07.jpg" />
      <div className="container-x py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {editions.map((e) => (
            <Link key={e.id} href={e.status === "ACTIVE" ? "/" : `/editions/${e.year}`} className="group card overflow-hidden">
              <div className="relative aspect-[16/10] bg-ink">
                <Image src={e.heroImage} alt={`Culinaire Malaysia ${e.year}`} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover opacity-80 transition duration-500 group-hover:scale-105" />
                <div className="absolute left-4 top-4">{e.status === "ACTIVE" ? <Badge tone="green">Upcoming · registration open</Badge> : <Badge tone="gold">Archived</Badge>}</div>
              </div>
              <div className="p-6">
                <p className="font-display text-4xl">{e.year}</p>
                <p className="mt-1 text-sm text-stone">{ordinal(e.ordinal)} edition · {fmtRange(e.startDate, e.endDate)}</p>
                <p className="mt-3 text-sm italic">“{e.theme}”</p>
                <p className="mt-4 text-sm font-semibold text-gold-deep">{e.status === "ACTIVE" ? "Go to current edition →" : `${e._count.results} results · gallery · sponsors →`}</p>
              </div>
            </Link>
          ))}
          <div className="card flex flex-col justify-center border-dashed p-6 text-sm text-stone">
            <p className="font-display text-2xl text-ink">1993 – 2021</p>
            <p className="mt-2">Earlier editions are being digitised from the association&apos;s archives and will be added here (Phase 2 — legacy data import).</p>
          </div>
        </div>
      </div>
    </>
  );
}
