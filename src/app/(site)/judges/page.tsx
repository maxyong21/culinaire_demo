import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "Judges" };

export default async function JudgesPage() {
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const judges = await db.editionJudge.findMany({ where: { editionId: e.id }, include: { judge: true }, orderBy: { sortOrder: "asc" } });
  const [chief, ...rest] = judges;
  return (
    <>
      <PageHero eyebrow={`CM${e.year}`} title={t("our_judges")} subtitle="An international jury judging to World Association of Chefs' Societies (WACS) standards." image="/seed/p01.jpg" />
      <div className="container-x py-16">
        {chief && (
          <article className="mb-14 grid items-center gap-8 bg-ink p-8 text-white md:grid-cols-[auto_1fr] md:p-12">
            <div className="flex h-36 w-36 items-center justify-center rounded-full border border-gold font-display text-5xl text-gold-light" aria-hidden>
              {chief.judge.name.replace(/^Chef\s/, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </div>
            <div>
              <p className="eyebrow text-gold-light!">{chief.role}</p>
              <h2 className="mt-2 font-display text-4xl">{chief.judge.name}</h2>
              <p className="mt-1 text-sm text-white/60">{chief.judge.title} · {chief.judge.country}</p>
              <p className="mt-4 max-w-2xl text-white/80">{L(chief.judge, "bio")}</p>
            </div>
          </article>
        )}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(({ judge }) => (
            <article key={judge.id} className="card flex gap-5 p-6">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cream font-display text-xl text-gold-deep" aria-hidden>
                {judge.name.replace(/^Chef\s/, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </div>
              <div>
                <h3 className="font-display text-xl">{judge.name}</h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-deep">{judge.country}</p>
                <p className="mt-1 text-xs text-stone">{judge.title}</p>
                <p className="mt-3 text-sm text-ink-soft">{L(judge, "bio")}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}
