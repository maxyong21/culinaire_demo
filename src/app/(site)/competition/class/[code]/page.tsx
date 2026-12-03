import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FileText, Users, Clock, ShieldCheck, Scale } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState, slotUsage } from "@/server/edition";
import { rm } from "@/lib/format";
import { SlotMeter } from "@/components/site/SlotMeter";
import { AddToCart } from "@/components/shop/AddToCart";

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return { title: `Class ${code}` };
}

export default async function ClassPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) notFound();
  const c = await db.competitionClass.findFirst({ where: { editionId: e.id, code: code.toUpperCase() }, include: { category: true } });
  if (!c) notFound();
  const used = (await slotUsage(e.id))[c.id] ?? 0;
  const st = regState(e);
  const regOpen = st === "OPEN" || st === "CLOSING";
  const full = used >= c.slotLimit;
  const team = c.entryType === "TEAM";
  const related = await db.competitionClass.findMany({ where: { categoryId: c.categoryId, NOT: { id: c.id } }, orderBy: { sortOrder: "asc" } });

  return (
    <div className="container-x py-10">
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1 text-xs text-stone">
        <Link href="/competition" className="hover:text-ink">{t("nav_competition")}</Link><ChevronRight size={12} />
        <Link href={`/competition/${c.category.slug}`} className="hover:text-ink">{L(c.category, "name")}</Link><ChevronRight size={12} />
        <span className="text-ink">{c.code}</span>
      </nav>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image src={c.category.image} alt={`${L(c.category, "name")} competition`} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
            <span className="absolute left-4 top-4 bg-ink px-3 py-1.5 font-mono text-sm font-semibold tracking-wider text-gold-light">{c.code}</span>
          </div>
          <h2 className="mt-10 font-display text-2xl">About this class</h2>
          <p className="mt-3 leading-relaxed text-ink-soft">{L(c, "description")}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              [Users, "Entry format", team ? `Team of ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""}` : "Individual competitor"],
              [Clock, "Duration", c.durationMins ? `${c.durationMins} minutes practical` : "Static display — set up on the day"],
              [Scale, "Judging", "WACS guidelines: taste 40%, technique 30%, presentation 20%, hygiene 10%"],
              [ShieldCheck, "Limits", `Max ${c.maxEntriesPerOrg ?? "—"} entr${c.maxEntriesPerOrg === 1 ? "y" : "ies"} per organisation · ${c.slotLimit} slots total`],
            ].map(([Icon, k, v]) => {
              const I = Icon as typeof Users;
              return (
                <div key={k as string} className="flex gap-3 border border-sand bg-white p-4">
                  <I size={20} className="mt-0.5 shrink-0 text-gold" aria-hidden />
                  <div><p className="text-xs font-semibold uppercase tracking-wider text-stone">{k as string}</p><p className="mt-1 text-sm">{v as string}</p></div>
                </div>
              );
            })}
          </div>
          <a href="/rules" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gold-deep hover:underline"><FileText size={16} /> Download {c.category.nameEn} rule book (PDF)</a>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">{L(c.category, "name")}</p>
            <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{L(c, "name")}</h1>
            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-sand py-5">
              <div><p className="text-xs text-stone">{t("member")}</p><p className="whitespace-nowrap font-display text-3xl">{rm(c.feeMember)}</p></div>
              <div><p className="text-xs text-stone">{t("non_member")}</p><p className="whitespace-nowrap font-display text-3xl text-stone">{rm(c.feeNonMember)}</p></div>
            </div>
            <p className="mt-2 text-xs text-stone">{t("per_entry")} · member rate applied automatically for association hotels</p>
            <div className="mt-6"><SlotMeter used={used} limit={c.slotLimit} leftLabel={t("slots_left")} fullLabel={t("full")} /></div>
            <div className="mt-6">
              <AddToCart classId={c.id} withQty={!team && (c.maxEntriesPerOrg ?? 1) > 1} maxQty={c.maxEntriesPerOrg ?? 1} label={t("add_to_cart")}
                disabled={!regOpen || full || !c.isOpen} disabledLabel={full ? t("full") : !c.isOpen ? "Class closed" : t("reg_closed")} />
            </div>
            <p className="mt-4 text-xs text-stone">You&apos;ll assign competitors from your hotel roster at checkout.</p>
          </div>
          {related.length > 0 && (
            <div className="mt-6">
              <p className="label">More in {L(c.category, "name")}</p>
              <ul className="divide-y divide-sand border border-sand bg-white">
                {related.map((r) => (
                  <li key={r.id}><Link href={`/competition/class/${r.code}`} className="flex justify-between px-4 py-3 text-sm hover:bg-cream"><span><span className="mr-2 font-mono text-xs text-gold-deep">{r.code}</span>{L(r, "name")}</span><span className="text-stone">{rm(r.feeMember)}</span></Link></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
