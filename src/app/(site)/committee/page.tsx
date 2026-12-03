"use client";
import { useApp } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";

export default function CommitteePage() {
  const { edition: e, db } = useApp();
  const members = sortBy(db.committee.filter((m) => m.editionId === e.id), (m) => m.sortOrder);
  const [lead, ...rest] = members;
  return (
    <>
      <PageHero variant="editorial" eyebrow={`CM${e.year}`} title="Organising Committee" subtitle="The industry professionals who plan and run Culinaire Malaysia on behalf of the hotel industry." image={IMG.committee} imageAlt="A chef at the pass of a professional kitchen" />
      <div className="container-x py-16 lg:py-24">
        {lead && (
          <div className="mb-14 grid gap-6 border-b border-line pb-14 md:grid-cols-[220px_1fr]">
            <p className="caption pt-2">{lead.position}</p>
            <div>
              <p className="title-1">{lead.name}</p>
              <p className="mt-2 text-sm text-stone">{lead.organisation}</p>
            </div>
          </div>
        )}
        <ul className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((m) => (
            <li key={m.id} className="border-t border-line py-7">
              <p className="caption">{m.position}</p>
              <p className="mt-3 font-display text-2xl font-light">{m.name}</p>
              <p className="mt-1.5 text-xs text-stone">{m.organisation}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
