"use client";
import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { updateCartItemAction } from "@/app/actions/shop";
import { rm, cn } from "@/lib/format";

export type CartLine = { id: string; quantity: number; code: string; name: string; category: string; fee: number; team: string; max: number; left: number };

export function CartLines({ lines }: { lines: CartLine[] }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  const update = (id: string, q: number) =>
    start(async () => {
      const r = await updateCartItemAction(id, q);
      setErr(r.error ?? null);
      router.refresh();
    });
  return (
    <div className={cn("divide-y divide-sand border border-sand bg-white", pending && "opacity-60")}>
      {lines.map((l) => (
        <div key={l.id} className="flex flex-wrap items-center gap-4 p-5">
          <span className="rounded-sm bg-ink px-2 py-1 font-mono text-[11px] font-semibold text-gold-light">{l.code}</span>
          <div className="min-w-48 flex-1">
            <Link href={`/competition/class/${l.code}`} className="font-display text-lg hover:text-gold-deep">{l.name}</Link>
            <p className="text-xs text-stone">{l.category} · {l.team} · {rm(l.fee)} per entry</p>
            {l.left < l.quantity && <p className="mt-1 text-xs font-semibold text-chilli">Only {l.left} slot(s) left — reduce quantity</p>}
          </div>
          <div className="flex items-center border border-sand" role="group" aria-label={`Entries for ${l.code}`}>
            <button className="p-2 hover:bg-cream" onClick={() => update(l.id, l.quantity - 1)} aria-label="Decrease"><Minus size={14} /></button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums">{l.quantity}</span>
            <button className="p-2 hover:bg-cream disabled:opacity-30" disabled={l.quantity >= l.max} onClick={() => update(l.id, l.quantity + 1)} aria-label="Increase"><Plus size={14} /></button>
          </div>
          <p className="w-24 text-right font-semibold tabular-nums">{rm(l.fee * l.quantity)}</p>
          <button onClick={() => update(l.id, 0)} className="p-2 text-stone hover:text-chilli" aria-label={`Remove ${l.code}`}><Trash2 size={16} /></button>
        </div>
      ))}
      {err && <p role="alert" className="p-4 text-sm text-chilli">{err}</p>}
    </div>
  );
}
