"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Check, X, RotateCcw, ShieldCheck } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, orderFull, sortBy } from "@/lib/demo/queries";
import { approveAll, reviewEntry, saveAdminNote, verifyPayment } from "@/lib/demo/actions";
import { asset } from "@/lib/asset";
import { rm, fmtDateTime } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";
import { Flash, Panel } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/Badge";

export default function ApplicationDetail() {
  const id = useSearchParams().get("id") ?? "";
  const [err, setErr] = useState<string>();
  const { db } = useApp();
  const raw = byId(db.orders, id);
  if (!raw) return <div className="py-20 text-center"><h1 className="title-2">Application not found</h1><Link href="/admin/applications" className="btn-dark mt-6">Applications</Link></div>;
  const o = { ...orderFull(db, raw), user: byId(db.users, raw.userId) ?? { name: "—", email: "—" } };
  const ids = new Set([o.id, ...o.entries.map((e) => e.id), ...o.payments.map((p) => p.id)]);
  const logs = sortBy(db.auditLog.filter((l) => ids.has(l.entityId)), (l) => l.createdAt, -1);
  const run = (r: { error?: string }) => setErr(r.error);
  const paid = o.payments.some((p) => p.status === "SUCCESS" || p.status === "VERIFIED");
  const pendingCount = o.entries.filter((e) => e.status === "PENDING").length;

  return (
    <div>
      <Link href="/admin/applications" className="inline-flex items-center gap-1 text-sm text-stone hover:text-ink"><ChevronLeft size={16} /> Applications</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-3xl"><span className="font-mono">{o.orderNo}</span></h1>
        <StatusBadge kind="order" status={o.status} />
        <span className="text-sm text-stone">submitted {o.submittedAt ? fmtDateTime(o.submittedAt) : "—"}</span>
        {pendingCount > 0 && (
          <form action={() => run(approveAll(o.id))} className="ml-auto">
            <button className="btn-primary btn-sm" disabled={!paid} title={paid ? "" : "Payment not yet received"}><Check size={14} /> Approve all pending ({pendingCount})</button>
          </form>
        )}
      </div>
      <Flash err={err} />

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <div className="space-y-6">
          <Panel title={`Entries (${o.entries.length})`}>
            <ul className="divide-y divide-line">
              {o.entries.map((e) => (
                <li key={e.id} className="p-5">
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="rounded-sm bg-ink px-2 py-1 font-mono text-[11px] text-gold-light">{e.class.code}</span>
                    <div className="min-w-48 flex-1">
                      <p className="font-medium">{e.class.nameEn} <span className="text-xs text-stone">· {byId(db.categories, e.class.categoryId)?.nameEn} · {rm(e.fee)}</span></p>
                      <p className="mt-1 text-sm text-stone">{e.members.map((m) => `${m.participant.fullName} (${m.participant.position}, IC ${m.participant.icOrPassport})`).join(" · ")}</p>
                      {e.entryNo && <p className="mt-1 font-mono text-xs text-pandan">Entry no. {e.entryNo}</p>}
                      {e.rejectionReason && <p className="mt-1 text-xs text-chilli">Reason: {e.rejectionReason}</p>}
                    </div>
                    <StatusBadge kind="entry" status={e.status} />
                  </div>
                  {o.status !== "PENDING_PAYMENT" && o.status !== "CANCELLED" && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 pl-0 sm:pl-14">
                      {e.status !== "APPROVED" && <form action={() => run(reviewEntry(e.id, "APPROVED"))}><button className="btn btn-sm border border-pandan/30 bg-pandan/10 text-pandan hover:bg-pandan/15" disabled={!paid}><Check size={13} /> Approve</button></form>}
                      {e.status !== "REJECTED" && (
                        <form action={(fd) => run(reviewEntry(e.id, "REJECTED", String(fd.get("reason") || "")))} className="flex gap-2">
                          <input name="reason" placeholder="Reason (sent to hotel)" className="input w-56! py-1.5! text-xs!" aria-label="Rejection reason" />
                          <button className="btn btn-sm border border-chilli/30 bg-chilli/[0.06] text-chilli hover:bg-chilli/10"><X size={13} /> Reject</button>
                        </form>
                      )}
                      {e.status !== "PENDING" && <form action={() => run(reviewEntry(e.id, "PENDING"))}><button className="btn btn-sm text-stone hover:text-ink"><RotateCcw size={13} /> Reset</button></form>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-line px-5 py-3 text-sm"><span className="font-semibold">Total</span><span className="font-display text-xl">{rm(o.total)}</span></div>
          </Panel>

          <Panel title="Internal notes">
            <form action={(fd) => saveAdminNote(o.id, String(fd.get("note") || ""))} className="p-5">
              <textarea name="note" defaultValue={o.adminNotes ?? ""} rows={3} className="input" placeholder="Visible to secretariat only" aria-label="Internal notes" />
              <button className="btn-outline btn-sm mt-3">Save note</button>
            </form>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Organisation">
            <dl className="space-y-2 p-5 text-sm">
              <div><dt className="text-xs text-stone">Name</dt><dd className="font-medium">{o.organization.name} {o.organization.isMember ? <span className="rounded bg-gold/10 px-1.5 text-[10px] font-semibold text-gold-deep">MEMBER</span> : <span className="text-xs text-stone">(non-member)</span>}</dd></div>
              <div><dt className="text-xs text-stone">Location</dt><dd>{o.organization.city}, {o.organization.state}</dd></div>
              <div><dt className="text-xs text-stone">Coordinator</dt><dd>{o.user.name} · {o.user.email}</dd></div>
              <div><dt className="text-xs text-stone">Billing</dt><dd>{o.billingName}<br />{o.billingEmail} · {o.billingPhone}<br /><span className="text-stone">{o.billingAddress}</span></dd></div>
            </dl>
          </Panel>

          <Panel title="Payments">
            <ul className="divide-y divide-line">
              {o.payments.map((p) => (
                <li key={p.id} className="space-y-2 p-5 text-sm">
                  <div className="flex items-center justify-between"><span>{PAYMENT_METHODS[p.method as keyof typeof PAYMENT_METHODS]?.label}</span><StatusBadge kind="payment" status={p.status} /></div>
                  <p className="text-xs text-stone">{rm(p.amount)}{p.channel && ` · ${p.channel}`}{p.gatewayRef && ` · ${p.gatewayRef}`} · {fmtDateTime(p.createdAt)}</p>
                  {p.failureReason && <p className="text-xs text-chilli">{p.failureReason}</p>}
                  {p.proofUrl && (
                    <a href={asset(p.proofUrl)} target="_blank" rel="noreferrer" className="block overflow-hidden rounded border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.proofUrl.startsWith("data:application/pdf") ? <span className="block p-3 text-xs">📄 View PDF proof</span> : <img src={asset(p.proofUrl)} alt="Uploaded proof of payment" className="max-h-56 w-full object-contain bg-cream" />}
                    </a>
                  )}
                  {p.status === "AWAITING_VERIFICATION" && (
                    <div className="flex gap-2">
                      <form action={() => run(verifyPayment(p.id, true))}><button className="btn btn-sm bg-pandan text-white" disabled={!p.proofUrl}><ShieldCheck size={13} /> Verify payment</button></form>
                      {p.proofUrl && <form action={() => run(verifyPayment(p.id, false))}><button className="btn btn-sm border border-line text-chilli">Reject proof</button></form>}
                    </div>
                  )}
                  {p.status === "AWAITING_VERIFICATION" && !p.proofUrl && <p className="text-xs text-stone">Waiting for hotel to upload proof.</p>}
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Audit trail">
            <ul className="divide-y divide-line text-xs">
              {logs.map((l) => <li key={l.id} className="px-5 py-2.5"><b>{l.action}</b> {l.detail && <span className="text-stone">· {l.detail}</span>}<span className="block text-stone">{fmtDateTime(l.createdAt)} · {l.actor}</span></li>)}
              {!logs.length && <li className="px-5 py-3 text-stone">No activity yet.</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
