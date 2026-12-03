import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { portraitFor, IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";
import { MediaFrame } from "@/components/ui/MediaFrame";
import { Section } from "@/components/ui/Section";

export const metadata = { title: "Jury" };

export default async function JudgesPage() {
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const judges = await db.editionJudge.findMany({ where: { editionId: e.id }, include: { judge: true }, orderBy: { sortOrder: "asc" } });
  const countries = [...new Set(judges.map((j) => j.judge.country))];
  const [chief, ...rest] = judges;
  return (
    <>
      <PageHero
        eyebrow={`CM${e.year} · ${t("nav_judges")}`}
        title={t("our_judges")}
        subtitle={`${judges.length} judges${countries.length > 1 ? ` from ${countries.length} nations` : ""} assess every entry, class by class.`}
        image={IMG.jury}
        meta={countries.length > 1 && <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory/60">{countries.join(" · ")}</p>}
      />

      {chief && (
        <Section tone="dark" size="sm">
          <article className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <MediaFrame src={portraitFor(1).src} position={portraitFor(1).pos} alt="" treatment="cine" aspect="aspect-[4/5]" overlay="none" sizes="(min-width:1024px) 40vw, 100vw" />
            <div>
              <p className="eyebrow-light">{chief.role}</p>
              <h2 className="display mt-5 text-ivory">{chief.judge.name}</h2>
              <p className="mt-4 text-sm uppercase tracking-[0.16em] text-ivory/55">{chief.judge.title} · {chief.judge.country}</p>
              <div className="mt-8 h-px w-16 bg-gold" />
              <p className="lead mt-8 max-w-xl text-ivory/75">{L(chief.judge, "bio")}</p>
            </div>
          </article>
        </Section>
      )}

      <Section tone="light">
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map(({ judge }, i) => {
            const p = portraitFor(i + 2);
            return (
              <article key={judge.id}>
                <MediaFrame src={p.src} position={p.pos} alt="" treatment="cine" aspect="aspect-[5/4]" sizes="(min-width:1024px) 33vw, 50vw" overlay="bottom">
                  <span className="absolute bottom-4 left-5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-light">{judge.country}</span>
                </MediaFrame>
                <h3 className="title-3 mt-6">{judge.name}</h3>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-deep">{judge.title}</p>
                <p className="mt-4 text-sm leading-relaxed text-stone">{L(judge, "bio")}</p>
              </article>
            );
          })}
        </div>
        <p className="mt-16 border-t border-line pt-6 text-xs text-stone">Portrait imagery is illustrative. Official judge photographs will be supplied by the organiser.</p>
      </Section>
    </>
  );
}
