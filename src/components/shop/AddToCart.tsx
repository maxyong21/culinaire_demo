"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCart } from "@/lib/demo/actions";
import { cn } from "@/lib/format";

export function AddToCart({ classId, disabled, disabledLabel, label = "Add to cart", withQty, maxQty = 3, compact }: {
  classId: string; disabled?: boolean; disabledLabel?: string; label?: string; withQty?: boolean; maxQty?: number; compact?: boolean;
}) {
  const [qty, setQty] = useState(1);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const router = useRouter();

  const add = () =>
    start(async () => {
      const r = addToCart(classId, qty);
      if (r.needLogin) {
        router.push(`/login/?next=${encodeURIComponent(window.location.pathname.replace(process.env.NEXT_PUBLIC_BASE_PATH || "", ""))}`);
        return;
      }
      setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: r.message ?? "Added" });
      setTimeout(() => setMsg(null), 4500);
    });

  if (disabled) return <button className={cn("btn-outline w-full", compact && "btn-sm py-3!")} disabled>{disabledLabel}</button>;

  return (
    <div>
      <div className="flex gap-2">
        {withQty && (
          <div className="flex items-center border border-line bg-white" role="group" aria-label="Number of entries">
            <button type="button" className="p-2.5 text-stone hover:text-ink" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Fewer entries"><Minus size={14} /></button>
            <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">{qty}</span>
            <button type="button" className="p-2.5 text-stone hover:text-ink" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="More entries"><Plus size={14} /></button>
          </div>
        )}
        <button type="button" onClick={add} disabled={pending} className={cn("btn-dark flex-1", compact && "btn-sm py-3!")}>
          <ShoppingBag size={14} strokeWidth={1.8} aria-hidden /> {pending ? "Adding…" : label}
        </button>
      </div>
      {msg && (
        <div role="status" className={cn("mt-3 flex items-start gap-2 text-xs", msg.ok ? "text-pandan" : "text-chilli")}>
          {msg.ok && <Check size={14} className="mt-px shrink-0" />}
          <span>{msg.text}{msg.ok && <> · <Link href="/cart" className="font-semibold underline">View cart</Link></>}</span>
        </div>
      )}
    </div>
  );
}
