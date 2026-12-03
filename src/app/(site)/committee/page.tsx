import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "Organising Committee" };

export default async function CommitteePage() {
  const e = await getActiveEdition();
  if (!e) return null;
  const members = await db.committeeMember.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHero eyebrow={`CM${e.year}`} title="Organising Committee" subtitle="The volunteers and industry professionals who bring Culinaire Malaysia to life." image="/seed/p07.jpg" />
      <div className="container-x py-16">
        <div className="grid gap-px overflow-hidden border border-sand bg-sand sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m, i) => (
            <div key={m.id} className="bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">{m.position}</p>
              <p className={i < 2 ? "mt-2 font-display text-2xl" : "mt-2 font-display text-xl"}>{m.name}</p>
              <p className="mt-1 text-xs text-stone">{m.organisation}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
