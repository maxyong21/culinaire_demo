"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { byId, editionClasses, sortBy } from "@/lib/demo/queries";
import { saveResults } from "@/lib/demo/actions";
import { AdminTitle, Flash, Panel } from "@/components/admin/ui";
import { AwardBadge } from "@/components/ui/Badge";
import { cn } from "@/lib/format";

export default function ResultsAdmin() {
  const params = useSearchParams();
  const [msg, setMsg] = useState<string>();
  const sp = { class: params.get("class") ?? undefined, msg };
  const { db, adminEd: e } = useApp();
  const classes = editionClasses(db, e.id).map((c) => ({ ...c, _count: { results: db.results.filter((r) => r.classId === c.id).length, entries: db.entries.filter((x) => x.classId === c.id && x.status === "APPROVED").length } }));
  const sel = classes.find((c) => c.id === sp.class) ?? classes.find((c) => c._count.entries > 0) ?? classes[0];
  const entries = sel ? sortBy(db.entries.filter((x) => x.classId === sel.id && x.status === "APPROVED"), (x) => x.entryNo ?? "").map((en) => {
    const order = byId(db.orders, en.orderId)!;
    return { ...en, order: { ...order, organization: byId(db.organizations, order.organizationId)! }, members: db.entryMembers.filter((m) => m.entryId === en.id).map((m) => ({ ...m, participant: byId(db.participants, m.participantId)! })) };
  }) : [];
  const results = sel ? sortBy(db.results.filter((r) => r.classId === sel.id), (r) => r.score ?? 0, -1) : [];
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
              <form key={sel.id} action={(fd) => { const scores: Record<string, number> = {}; for (const [k, v] of fd.entries()) if (k.startsWith("score_")) scores[k.slice(6)] = Number(v) || 0; setMsg(saveResults(sel.id, scores, fd.get("publish") === "on").message); }}>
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
