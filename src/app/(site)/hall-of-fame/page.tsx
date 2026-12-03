import Link from "next/link";
import { Search, Star } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { IMG } from "@/lib/imagery";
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
  const filtered = Object.values(sp).some(Boolean);

  return (
    <>
      <PageHero eyebrow={`${t("since")} · ${editions.length} editions online`} title={t("nav_hof")} subtitle="Every medallist from every edition — search by year, discipline, class, hotel or competitor." image={IMG.hof} />

      <div className="border-b border-line bg-white">
        <form className="container-x grid gap-3 py-6 md:grid-cols-[1.6fr_repeat(4,1fr)_auto]" role="search">
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone" aria-hidden />
            <label htmlFor="hotel" className="sr-only">Hotel or competitor</label>
            <input id="hotel" name="hotel" defaultValue={sp.hotel} placeholder="Hotel or competitor name" className="input pl-10!" />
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
      </div>

      <div className="container-x grid gap-14 py-14 lg:grid-cols-[1fr_340px] lg:py-20">
        <div>
          <div className="mb-6 flex items-baseline justify-between border-b border-line pb-4">
            <p className="text-sm text-stone"><b className="numeral text-2xl text-ink">{count}</b> <span className="ml-1">medallists{sp.hotel && <> matching “{sp.hotel}”</>}</span></p>
            {filtered && <Link href="/hall-of-fame" className="btn-link link-u">Clear filters</Link>}
          </div>

          {/* Desktop rows */}
          <div className="hidden md:block">
            <div className="grid grid-cols-[70px_150px_1fr_1fr_90px_60px] gap-4 border-b border-line pb-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-stone">
              <span>Year</span><span>Class</span><span>Winner</span><span>Hotel / Institution</span><span>Award</span><span className="text-right">Score</span>
            </div>
            <ul>
              {results.map((r) => (
                <li key={r.id} className="grid grid-cols-[70px_150px_1fr_1fr_90px_60px] items-center gap-4 border-b border-line/70 py-4 text-sm transition hover:bg-white">
                  <Link href={`/editions/${r.edition.year}`} className="numeral text-xl hover:text-gold-deep">{r.edition.year}</Link>
                  <span><Link href={qs({ cls: r.class.code })} className="font-mono text-[11px] text-gold-deep hover:underline">{r.class.code}</Link><span className="block truncate text-xs text-stone">{r.class.nameEn}</span></span>
                  <span className="font-medium">{r.winnerName}{r.isBestInClass && <Star size={12} className="ml-1.5 inline fill-gold text-gold" aria-label="Best in class" />}</span>
                  <Link href={qs({ hotel: r.organizationName })} className="text-ink-soft hover:text-gold-deep">{r.organizationName}</Link>
                  <span><AwardBadge award={r.award} /></span>
                  <span className="text-right font-mono text-xs tabular-nums text-stone">{r.score?.toFixed(2)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {results.map((r) => (
              <li key={r.id} className="border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="numeral text-xl">{r.edition.year}</span>
                  <AwardBadge award={r.award} />
                </div>
                <p className="mt-3 font-medium">{r.winnerName}{r.isBestInClass && <Star size={12} className="ml-1.5 inline fill-gold text-gold" aria-label="Best in class" />}</p>
                <p className="text-sm text-stone">{r.organizationName}</p>
                <p className="mt-3 flex justify-between text-xs text-stone"><span><span className="font-mono text-gold-deep">{r.class.code}</span> {r.class.nameEn}</span><span className="font-mono">{r.score?.toFixed(2)}</span></p>
              </li>
            ))}
          </ul>

          {!results.length && <p className="py-16 text-center text-stone">No winners match these filters.</p>}
          {pages > 1 && (
            <nav className="mt-10 flex flex-wrap gap-1.5" aria-label="Pagination">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <Link key={p} href={qs({ page: String(p) })} className={cn("flex h-9 min-w-9 items-center justify-center border px-2 font-mono text-xs", p === page ? "border-ink bg-ink text-ivory" : "border-line bg-white hover:border-ink")} aria-current={p === page ? "page" : undefined}>{p}</Link>
              ))}
            </nav>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="tone-dark p-8">
            <p className="eyebrow-light">Medal table · {sp.year ?? "all years"}</p>
            <div className="mt-6 flex justify-end gap-4 border-b border-white/10 pb-3 font-mono text-[10px] uppercase text-ivory/45"><span>G</span><span>S</span><span>B</span></div>
            <ol>
              {leaderboard.map(([name, m], i) => (
                <li key={name} className="flex items-center gap-3 border-b border-white/[0.07] py-3.5 text-sm last:border-0">
                  <span className={cn("numeral w-6 text-lg", i < 3 ? "text-gold-light" : "text-ivory/35")}>{i + 1}</span>
                  <Link href={qs({ hotel: name })} className="flex-1 leading-tight text-ivory/85 hover:text-gold-light">{name}</Link>
                  <span className="flex gap-4 font-mono text-xs tabular-nums">
                    <span className="w-4 text-right text-gold-light" title="Gold">{m.G}</span><span className="w-4 text-right text-ivory/70" title="Silver">{m.S}</span><span className="w-4 text-right text-[#d4a27c]" title="Bronze">{m.B}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </>
  );
}
