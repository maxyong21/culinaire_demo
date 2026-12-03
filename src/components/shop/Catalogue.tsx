import Link from "next/link";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState, slotUsage } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";
import { ClassCard } from "@/components/shop/ClassCard";
import { cn } from "@/lib/format";
import { categoryImage, IMG } from "@/lib/imagery";

export async function Catalogue({ sp, categorySlug }: { sp: { cat?: string; type?: string; avail?: string; q?: string }; categorySlug?: string }) {
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const cat = categorySlug ?? sp.cat;
  const [categories, usage] = await Promise.all([
    db.category.findMany({
      where: { editionId: e.id },
      orderBy: { sortOrder: "asc" },
      include: { classes: { orderBy: { sortOrder: "asc" } } },
    }),
    slotUsage(e.id),
  ]);
  const st = regState(e);
  const regOpen = st === "OPEN" || st === "CLOSING";
  const q = (sp.q ?? "").toLowerCase();
  const filtered = categories
    .filter((c) => !cat || c.slug === cat)
    .map((c) => ({
      ...c,
      classes: c.classes.filter((k) =>
        (!sp.type || k.entryType === sp.type) &&
        (!sp.avail || (usage[k.id] ?? 0) < k.slotLimit) &&
        (!q || `${k.code} ${k.nameEn} ${k.nameMs}`.toLowerCase().includes(q)),
      ),
    }))
    .filter((c) => c.classes.length);
  const current = categories.find((c) => c.slug === cat);
  const labels = { add: t("add_to_cart"), full: t("full"), slotsLeft: t("slots_left"), member: t("member"), nonMember: t("non_member"), team: t("team"), individual: t("individual") };
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    if (categorySlug) p.delete("cat");
    const s = p.toString();
    return s ? `?${s}` : "?";
  };
  const totalClasses = categories.reduce((a, c) => a + c.classes.length, 0);

  return (
    <>
      <PageHero
        variant={current ? "editorial" : "cinematic"}
        eyebrow={`CM${e.year} · ${current ? `${current.code} · ${current.classes.length} classes` : t("nav_competition")}`}
        title={current ? L(current, "name") : t("categories")}
        subtitle={current ? L(current, "description") : `${totalClasses} classes across ${categories.length} disciplines. Add classes to your cart — one checkout registers your whole hotel team.`}
        image={current ? categoryImage(current.code, current.image) : IMG.competition}
        imageAlt={current ? `${L(current, "name")} competition` : ""}
      />
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[250px_1fr] lg:gap-16 lg:py-20">
        {/* Filter rail */}
        <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start" aria-label="Filters">
          <p className="eyebrow mb-6">Refine</p>
          <form action={categorySlug ? `/competition/${categorySlug}` : "/competition"} className="mb-8">
            <label htmlFor="q" className="label">Search classes</label>
            <input id="q" name="q" defaultValue={sp.q} placeholder="e.g. latte, CA-03" className="input" />
            {sp.type && <input type="hidden" name="type" value={sp.type} />}
            {sp.avail && <input type="hidden" name="avail" value={sp.avail} />}
          </form>
          <p className="label">Category</p>
          <nav className="mb-8 flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-l lg:border-line">
            <Link href="/competition" className={cn("-ml-px whitespace-nowrap border-l-2 px-4 py-2.5 text-sm", !cat ? "border-gold font-semibold text-ink" : "border-transparent text-stone hover:text-ink")}>All categories</Link>
            {categories.map((c) => (
              <Link key={c.id} href={`/competition/${c.slug}`} className={cn("-ml-px flex justify-between whitespace-nowrap border-l-2 px-4 py-2.5 text-sm", cat === c.slug ? "border-gold font-semibold text-ink" : "border-transparent text-stone hover:text-ink")}>
                {L(c, "name")} <span className="ml-3 font-mono text-[11px] text-stone">{String(c.classes.length).padStart(2, "0")}</span>
              </Link>
            ))}
          </nav>
          <p className="label">Entry type</p>
          <div className="mb-8 flex flex-wrap gap-2">
            {[["", "All"], ["INDIVIDUAL", t("individual")], ["TEAM", t("team")]].map(([v, l]) => (
              <Link key={v} href={qs({ type: v || undefined })} className={cn("border px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em]", (sp.type ?? "") === v ? "border-ink bg-ink text-ivory" : "border-line bg-white text-ink-soft hover:border-ink")}>{l}</Link>
            ))}
          </div>
          <Link href={qs({ avail: sp.avail ? undefined : "1" })} className="flex items-center gap-2 text-sm">
            <span className={cn("flex h-4 w-4 items-center justify-center border", sp.avail ? "border-pandan bg-pandan text-white" : "border-stone/50 bg-white")} aria-hidden>{sp.avail ? "✓" : ""}</span>
            Only show available
          </Link>
          {!regOpen && <p className="callout mt-8 text-xs">Registration is currently closed. You can still browse classes.</p>}
        </aside>

        <div className="space-y-20">
          {filtered.length === 0 && <p className="py-12 text-center text-stone">No classes match your filters.</p>}
          {filtered.map((c) => (
            <section key={c.id} aria-labelledby={`cat-${c.slug}`}>
              {!current && (
                <div className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-5">
                  <div>
                    <p className="eyebrow">{c.code} · {c.classes.length} {t("classes").toLowerCase()}</p>
                    <h2 id={`cat-${c.slug}`} className="title-2 mt-3">{L(c, "name")}</h2>
                  </div>
                  <Link href={`/competition/${c.slug}`} className="btn-link link-u shrink-0">{t("view_all")} →</Link>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {c.classes.map((k) => (
                  <ClassCard key={k.id} c={k} used={usage[k.id] ?? 0} regOpen={regOpen} name={L(k, "name")} labels={labels} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
