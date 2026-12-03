"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus } from "lucide-react";
import { createTicketOrderAction } from "@/app/actions/tickets";
import { rm, cn } from "@/lib/format";

export function TicketForm({ priceGeneral, priceStudent }: { priceGeneral: number; priceStudent: number }) {
  const [q, setQ] = useState({ general: 2, student: 0 });
  const [f, setF] = useState({ buyerName: "", buyerEmail: "", institution: "", method: "FPX" });
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const total = q.general * priceGeneral + q.student * priceStudent;
  const Row = ({ k, title, sub, price }: { k: "general" | "student"; title: string; sub: string; price: number }) => (
    <div className="flex items-center justify-between gap-4 border-b border-sand py-5">
      <div><p className="font-display text-xl">{title}</p><p className="text-xs text-stone">{sub}</p></div>
      <p className="ml-auto font-semibold">{rm(price)}</p>
      <div className="flex items-center border border-sand" role="group" aria-label={`${title} quantity`}>
        <button type="button" className="p-2" onClick={() => setQ({ ...q, [k]: Math.max(0, q[k] - 1) })} aria-label="Decrease"><Minus size={14} /></button>
        <span className="w-8 text-center font-semibold tabular-nums">{q[k]}</span>
        <button type="button" className="p-2" onClick={() => setQ({ ...q, [k]: Math.min(20, q[k] + 1) })} aria-label="Increase"><Plus size={14} /></button>
      </div>
    </div>
  );
  return (
    <form
      className="card p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createTicketOrderAction({ ...q, ...f });
          if (r.error) return setErr(r.error);
          router.push(r.redirectTo!);
        });
      }}
    >
      <h2 className="font-display text-3xl">Buy visitor tickets</h2>
      <p className="text-sm text-stone">Valid for one-day entry on any competition day.</p>
      <Row k="general" title="General admission" sub="Ages 13+ · access to all halls" price={priceGeneral} />
      <Row k="student" title="Student" sub="Valid student ID required at entry" price={priceStudent} />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="bn">Full name</label><input id="bn" className="input" value={f.buyerName} onChange={(e) => setF({ ...f, buyerName: e.target.value })} required /></div>
        <div><label className="label" htmlFor="be">Email (tickets sent here)</label><input id="be" type="email" className="input" value={f.buyerEmail} onChange={(e) => setF({ ...f, buyerEmail: e.target.value })} required /></div>
        {q.student > 0 && <div className="sm:col-span-2"><label className="label" htmlFor="bi">Institution (for student tickets)</label><input id="bi" className="input" value={f.institution} onChange={(e) => setF({ ...f, institution: e.target.value })} /></div>}
      </div>
      <p className="label mt-6">Payment</p>
      <div className="grid grid-cols-3 gap-2">
        {[["FPX", "FPX"], ["CARD", "Card"], ["EWALLET", "e-Wallet"]].map(([v, l]) => (
          <button type="button" key={v} onClick={() => setF({ ...f, method: v })} className={cn("border py-2.5 text-sm", f.method === v ? "border-ink bg-ink text-white" : "border-sand bg-white")} aria-pressed={f.method === v}>{l}</button>
        ))}
      </div>
      {err && <p role="alert" className="mt-4 text-sm text-chilli">{err}</p>}
      <div className="mt-6 flex items-center justify-between border-t border-sand pt-6">
        <div><p className="text-xs text-stone">Total</p><p className="font-display text-3xl">{rm(total)}</p></div>
        <button className="btn-primary" disabled={pending || total === 0}>{pending ? "Processing…" : "Continue to payment"}</button>
      </div>
    </form>
  );
}
