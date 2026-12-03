import Link from "next/link";
import { db } from "@/lib/db";
import { getAdminEdition } from "@/server/edition";
import { saveResultsAction } from "@/app/actions/admin";
import { AdminTitle, Flash, Panel } from "@/components/admin/ui";
import { AwardBadge } from "@/components/ui/Badge";
import { cn } from "@/lib/format";

export const metadata = { title: "Results" };

export default async function ResultsAdmin({ searchParams }: { searchParams: Promise<{ class?: string; msg?: string }> }) {
  const sp = await searchParams;
  const e = await getAdminEdition();
  const classes = await db.competitionClass.findMany({
    where: { editionId: e.id }, orderBy: { code: "asc" },
    include: { _count: { select: { results: true, entries: { where: { status: "APPROVED" } } } } },
  });
  const sel = classes.find((c) => c.id === sp.class) ?? classes.find((c) => c._count.entries > 0) ?? classes[0];
  const [entries, results] = sel
    ? await Promise.all([
        db.entry.findMany({ where: { classId: sel.id, status: "APPROVED" }, include: { members: { include: { participant: true } }, order: { include: { organization: true } } }, orderBy: { entryNo: "asc" } }),
        db.result.findMany({ where: { classId: sel.id }, orderBy: { score: "desc" } }),
      ])
    : [[], []];
  const scoreFor = (orgName: string, firstName: string) => results.find((r) => r.organizationName === orgName && r.winnerName.startsWith(firstName))?.score ?? "";

  return (
    <div>
      <Flash msg={sp.msg} />
      <AdminTitle title="Results entry" sub={`CM${e.year} · enter judges' final scores per class. Medals are assigned automatically (Gold ≥ 90, Silver ≥ 80, Bronze ≥ 70) and published straight to the archive and Hall of Fame.`} />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr] [&>*]:min-w-0">
        <Panel title="Classes">
          <ul className="max-h-[70vh] overflow-y-auto py-1 text-sm">
            {classes.map((c) => (
              <li key={c.id}>
                <Link href={`?class=${c.id}`} className={cn("flex items-center justify-between px-4 py-2", sel?.id === c.id ? "bg-ink text-white" : "hover:bg-ivory")}>
                  <span><span className="font-mono text-xs">{c.code}</span> <span className="text-xs opacity-70">{c.nameEn.slice(0, 18)}</span></span>
                  {c._count.results > 0 ? <span className="text-[10px] text-pandan">✓ {c._count.results}</span> : <span className="text-[10px] opacity-60">{c._count.entries}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        {sel && (
          <Panel title={`${sel.code} · ${sel.nameEn}`}>
            {entries.length === 0 ? (
              results.length ? (
                <div className="p-5">
                  <p className="mb-4 text-sm text-stone">Archived results (imported):</p>
                  <ul className="divide-y divide-line text-sm">{results.map((r) => <li key={r.id} className="flex items-center gap-3 py-2"><AwardBadge award={r.award} /><span className="flex-1">{r.winnerName} · <span className="text-stone">{r.organizationName}</span></span><span className="tabular-nums">{r.score}</span></li>)}</ul>
                </div>
              ) : <p className="p-5 text-sm text-stone">No approved entries in this class yet.</p>
            ) : (
              <form action={saveResultsAction.bind(null, sel.id)}>
                <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-stone"><tr><th className="px-5 py-2">Entry</th><th className="px-2 py-2">Competitor(s)</th><th className="px-2 py-2">Organisation</th><th className="w-32 px-5 py-2">Score /100</th></tr></thead>
                  <tbody className="divide-y divide-line">
                    {entries.map((en) => (
                      <tr key={en.id}>
                        <td className="px-5 py-2 font-mono text-xs">{en.entryNo}</td>
                        <td className="px-2 py-2">{en.members.map((m) => m.participant.fullName).join(", ")}</td>
                        <td className="px-2 py-2 text-stone">{en.order.organization.name}</td>
                        <td className="px-5 py-2"><input name={`score_${en.id}`} type="number" step="0.01" min="0" max="100" defaultValue={scoreFor(en.order.organization.name, en.members[0]?.participant.fullName ?? "")} className="input py-1.5!" aria-label={`Score for ${en.entryNo}`} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                <div className="flex flex-wrap items-center gap-4 border-t border-line px-5 py-4">
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="publish" defaultChecked className="h-4 w-4 accent-ink" /> Publish to website &amp; Hall of Fame</label>
                  <button className="btn-primary btn-sm ml-auto">Save results</button>
                </div>
                {results.length > 0 && (
                  <div className="border-t border-line px-5 py-4">
                    <p className="label">Current standings</p>
                    <ul className="space-y-1.5 text-sm">{results.map((r) => <li key={r.id} className="flex items-center gap-3"><AwardBadge award={r.award} /><span className="flex-1">{r.winnerName} · <span className="text-stone">{r.organizationName}</span></span><span className="tabular-nums">{r.score?.toFixed(2)}</span>{!r.published && <span className="text-xs text-gold-deep">draft</span>}</li>)}</ul>
                  </div>
                )}
              </form>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}
