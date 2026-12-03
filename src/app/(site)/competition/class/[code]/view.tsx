"use client";
import Link from "next/link";
import { ChevronRight, FileText, ArrowRight } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, classesOf, regState, slotUsage } from "@/lib/demo/queries";
import { rm } from "@/lib/format";
import { categoryImage } from "@/lib/imagery";
import { SlotMeter } from "@/components/site/SlotMeter";
import { AddToCart } from "@/components/shop/AddToCart";
import { MediaFrame } from "@/components/ui/MediaFrame";

export function ClassView({ code }: { code: string }) {
  const { t, L, edition: e, db } = useApp();
  const found = db.classes.find((x) => x.editionId === e.id && x.code === code.toUpperCase());
  if (!found) return <div className="container-x py-28 text-center"><h1 className="title-1">Class not found</h1><Link href="/competition" className="btn-dark mt-8">All classes</Link></div>;
  const c = { ...found, category: byId(db.categories, found.categoryId)! };
  const used = slotUsage(db, e.id)[c.id] ?? 0;
  const st = regState(e);
  const regOpen = st === "OPEN" || st === "CLOSING";
  const full = used >= c.slotLimit;
  const team = c.entryType === "TEAM";
  const related = classesOf(db, c.categoryId).filter((x) => x.id !== c.id);
  const spec = [
    ["Entry format", team ? `Team of ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""}` : "Individual competitor"],
    ["Duration", c.durationMins ? `${c.durationMins}-minute practical` : "Static display, set up on competition day"],
    ["Slots", `${c.slotLimit} entries in total`],
    ["Per organisation", c.maxEntriesPerOrg ? `Up to ${c.maxEntriesPerOrg} entr${c.maxEntriesPerOrg === 1 ? "y" : "ies"}` : "No limit"],
    ["Judging", "Criteria and scoring are set out in the class rule book"],
    ["Edition", `CM${e.year} · ${L(c.category, "name")}`],
  ];

  return (
    <>
      <div className="border-b border-line bg-ivory">
        <div className="container-x pt-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-stone">
            <Link href="/competition" className="hover:text-ink">{t("nav_competition")}</Link><ChevronRight size={11} />
            <Link href={`/competition/${c.category.slug}`} className="hover:text-ink">{L(c.category, "name")}</Link><ChevronRight size={11} />
            <span className="text-ink">{c.code}</span>
          </nav>
        </div>
        <div className="container-x grid gap-12 pb-16 pt-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16 lg:pb-24">
          <div>
            <div className="flex items-center gap-4"><span className="code-tag">{c.code}</span><span className="eyebrow">{L(c.category, "name")}</span></div>
            <h1 className="display mt-6">{L(c, "name")}</h1>
            <p className="lead mt-6 max-w-2xl text-stone">{L(c, "description")}</p>
            <MediaFrame src={categoryImage(c.category.code, c.category.image)} alt={`${L(c.category, "name")} competition`} aspect="aspect-[16/9]" treatment="cine" overlay="none" priority className="mt-12" sizes="(min-width:1024px) 55vw, 100vw" />

            <h2 className="caption mt-14">Class specification</h2>
            <dl className="mt-5 grid border-t border-line sm:grid-cols-2">
              {spec.map(([k, v]) => (
                <div key={k} className="border-b border-line py-5 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                  <dt className="caption">{k}</dt>
                  <dd className="mt-2 text-[15px] text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href="/rules" className="btn-link link-u mt-8"><FileText size={14} /> {c.category.nameEn} rule book</Link>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line bg-white p-7 sm:p-9">
              <p className="eyebrow">Registration</p>
              <div className="mt-6 grid grid-cols-2 border-y border-line">
                <div className="py-5 pr-4"><p className="caption">{t("member")}</p><p className="numeral mt-2 whitespace-nowrap text-[2.2rem] leading-none">{rm(c.feeMember)}</p></div>
                <div className="border-l border-line py-5 pl-5"><p className="caption">{t("non_member")}</p><p className="numeral mt-2 whitespace-nowrap text-[2.2rem] leading-none text-stone">{rm(c.feeNonMember)}</p></div>
              </div>
              <p className="mt-3 text-xs text-stone">{t("per_entry")} · member rate applied automatically for association hotels</p>
              <div className="mt-7"><SlotMeter used={used} limit={c.slotLimit} leftLabel={t("slots_left")} fullLabel={t("full")} /></div>
              <div className="mt-7">
                <AddToCart classId={c.id} withQty={!team && (c.maxEntriesPerOrg ?? 1) > 1} maxQty={c.maxEntriesPerOrg ?? 1} label={t("add_to_cart")}
                  disabled={!regOpen || full || !c.isOpen} disabledLabel={full ? t("full") : !c.isOpen ? "Class closed" : t("reg_closed")} />
              </div>
              <p className="mt-5 text-xs leading-relaxed text-stone">Competitors are assigned from your organisation&apos;s roster at checkout. One checkout can cover multiple classes and competitors.</p>
            </div>
            {related.length > 0 && (
              <div className="mt-8">
                <p className="caption mb-3">More in {L(c.category, "name")}</p>
                <ul className="border-t border-line">
                  {related.map((r) => (
                    <li key={r.id}>
                      <Link href={`/competition/class/${r.code}`} className="group flex items-center gap-4 border-b border-line py-3.5 text-sm">
                        <span className="w-12 font-mono text-[11px] text-gold-deep">{r.code}</span>
                        <span className="flex-1 transition group-hover:text-gold-deep">{L(r, "name")}</span>
                        <span className="whitespace-nowrap text-xs text-stone">{rm(r.feeMember)}</span>
                        <ArrowRight size={13} className="text-stone transition group-hover:translate-x-0.5 group-hover:text-ink" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
