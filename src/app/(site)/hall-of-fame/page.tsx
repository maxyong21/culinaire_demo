import Link from "next/link";
import { Search, Trophy, Star } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { PageHero } from "@/components/site/PageHero";
import { AwardBadge } from "@/components/ui/Badge";
import { AWARDS, AWARD_LABEL } from "@/lib/constants";
import { cn } from "@/lib/format";

export const metadata = { title: "Hall of Fame", description: "Search every Culinaire Malaysia winner by year, category, class and hotel." };

type SP = { year?: string; cat?: string; cls?: string; hotel?: string; award?: string; page?: string };

export default async function HallOfFame({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { t } = await getT();
  const editions = await db.edition.findMany({ where: { results: { some: {} } }, orderBy: { year: "desc" } });
  const categories = await db.category.findMany({ where: { editionId: editions[0]?.id }, orderBy: { sortOrder: "asc" } });
  const classes = await db.competitionClass.findMany({ where: { editionId: editions[0]?.id, ...(sp.cat ? { category: { code: sp.cat } } : {}) }, orderBy: { code: "asc" } });

  const where = {
    published: true,
    ...(sp.year ? { edition: { year: Number(sp.year) } } : {}),
    ...(sp.award ? { award: sp.award } : { award: { in: ["GOLD", "SILVER", "BRONZE"] } }),
    ...(sp.hotel ? { OR: [{ organizationName: { contains: sp.hotel } }, { winnerName: { contains: sp.hotel } }] } : {}),
    class: { ...(sp.cat ? { category: { code: sp.cat } } : {}), ...(sp.cls ? { code: sp.cls } : {}) },
  };
  const page = Math.max(1, Number(sp.page) || 1);
  const PER = 30;
  const [results, count, medalRows] = await Promise.all([
    db.result.findMany({ where, include: { class: { include: { category: true } }, edition: true }, orderBy: [{ edition: { year: "desc" } }, { class: { code: "asc" } }, { score: "desc" }], skip: (page - 1) * PER, take: PER }),
    db.result.count({ where }),
    db.result.groupBy({ by: ["organizationName", "award"], where: { published: true, ...(sp.year ? { edition: { year: Number(sp.year) } } : {}), award: { in: ["GOLD", "SILVER", "BRONZE"] } }, _count: true }),
  ]);
  const table: Record<string, { G: number; S: number; B: number }> = {};
  for (const r of medalRows) {
    table[r.organizationName] ??= { G: 0, S: 0, B: 0 };
    table[r.organizationName][r.award[0] as "G" | "S" | "B"] += r._count;
  }
  const leaderboard = Object.entries(table).sort((a, b) => b[1].G - a[1].G || b[1].S - a[1].S || b[1].B - a[1].B).slice(0, 10);
  const qs = (patch: Partial<SP>) => "?" + new URLSearchParams(Object.entries({ ...sp, page: undefined, ...patch }).filter(([, v]) => v) as [string, string][]).toString();
  const pages = Math.ceil(count / PER);

  return (
    <>
      <PageHero eyebrow={t("since")} title={t("nav_hof")} subtitle="Every medallist from every edition — search by year, discipline, class, hotel or competitor." image="/seed/p27.jpg" />
      <div className="container-x py-12">
        <form className="card grid gap-3 p-4 md:grid-cols-[1.5fr_repeat(4,1fr)_auto]" role="search">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone" aria-hidden />
            <label htmlFor="hotel" className="sr-only">Hotel or competitor</label>
            <input id="hotel" name="hotel" defaultValue={sp.hotel} placeholder="Hotel or competitor name" className="input pl-9!" />
          </div>
          <label className="sr-only" htmlFor="year">Year</label>
          <select id="year" name="year" defaultValue={sp.year ?? ""} className="input"><option value="">All years</option>{editions.map((e) => <option key={e.id} value={e.year}>{e.year}</option>)}</select>
          <label className="sr-only" htmlFor="cat">Category</label>
          <select id="cat" name="cat" defaultValue={sp.cat ?? ""} className="input"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.code}>{c.nameEn}</option>)}</select>
          <label className="sr-only" htmlFor="cls">Class</label>
          <select id="cls" name="cls" defaultValue={sp.cls ?? ""} className="input"><option value="">All classes</option>{classes.map((c) => <option key={c.id} value={c.code}>{c.code} {c.nameEn}</option>)}</select>
          <label className="sr-only" htmlFor="award">Award</label>
          <select id="award" name="award" defaultValue={sp.award ?? ""} className="input"><option value="">All medals</option>{AWARDS.map((a) => <option key={a} value={a}>{AWARD_LABEL[a]}</option>)}</select>
          <button className="btn-dark">Search</button>
        </form>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="mb-4 flex items-baseline justify-between">
              <p className="text-sm text-stone"><b className="text-ink">{count}</b> results{sp.hotel && <> for “{sp.hotel}”</>}</p>
              {Object.values(sp).some(Boolean) && <Link href="/hall-of-fame" className="text-xs font-semibold text-gold-deep">Clear filters</Link>}
            </div>
            <div className="overflow-x-auto border border-sand bg-white">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-cream/60 text-left text-xs uppercase tracking-wider text-stone"><tr><th className="px-4 py-3">Year</th><th className="px-4 py-3">Class</th><th className="px-4 py-3">Winner</th><th className="px-4 py-3">Hotel / Institution</th><th className="px-4 py-3">Award</th><th className="px-4 py-3 text-right">Score</th></tr></thead>
                <tbody className="divide-y divide-sand">
                  {results.map((r) => (
                    <tr key={r.id} className="hover:bg-cream/30">
                      <td className="px-4 py-3"><Link href={`/editions/${r.edition.year}`} className="font-display text-lg hover:text-gold-deep">{r.edition.year}</Link></td>
                      <td className="px-4 py-3"><Link href={qs({ cls: r.class.code })} className="font-mono text-xs text-gold-deep">{r.class.code}</Link> <span className="block text-xs text-stone">{r.class.nameEn}</span></td>
                      <td className="px-4 py-3 font-medium">{r.winnerName}{r.isBestInClass && <Star size={13} className="ml-1 inline fill-gold text-gold" aria-label="Best in class" />}</td>
                      <td className="px-4 py-3"><Link href={qs({ hotel: r.organizationName })} className="hover:text-gold-deep">{r.organizationName}</Link></td>
                      <td className="px-4 py-3"><AwardBadge award={r.award} /></td>
                      <td className="px-4 py-3 text-right tabular-nums text-stone">{r.score?.toFixed(2)}</td>
                    </tr>
                  ))}
                  {!results.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-stone">No winners match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
            {pages > 1 && (
              <nav className="mt-6 flex flex-wrap gap-1" aria-label="Pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <Link key={p} href={qs({ page: String(p) })} className={cn("flex h-9 min-w-9 items-center justify-center border px-2 text-sm", p === page ? "border-ink bg-ink text-white" : "border-sand bg-white")} aria-current={p === page ? "page" : undefined}>{p}</Link>
                ))}
              </nav>
            )}
          </div>

          <aside>
            <div className="bg-ink p-6 text-white">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light"><Trophy size={14} /> Medal table {sp.year ?? "· all years"}</p>
              <ol className="mt-5 space-y-3">
                {leaderboard.map(([name, m], i) => (
                  <li key={name} className="flex items-center gap-3 text-sm">
                    <span className={cn("w-6 font-display text-lg", i < 3 ? "text-gold-light" : "text-white/40")}>{i + 1}</span>
                    <Link href={qs({ hotel: name })} className="flex-1 leading-tight hover:text-gold-light">{name}</Link>
                    <span className="flex gap-1.5 font-mono text-xs tabular-nums">
                      <span className="text-[#f3d98b]" title="Gold">{m.G}</span><span className="text-white/70" title="Silver">{m.S}</span><span className="text-[#ecc39c]" title="Bronze">{m.B}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-[11px] text-white/40">Gold · Silver · Bronze</p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
