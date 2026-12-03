"use client";
import Link from "next/link";
import { ShoppingBag, ArrowRight, Info } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { useHydrated } from "@/lib/demo/store";
import { byId, cartOf, slotUsage } from "@/lib/demo/queries";
import { rm } from "@/lib/format";
import { CartLines, type CartLine } from "@/components/shop/CartLines";

export default function CartPage() {
  const { L, session, db, edition } = useApp();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="min-h-[50vh]" />;
  if (!session) {
    return (
      <div className="container-x max-w-xl! py-24 text-center">
        <ShoppingBag className="mx-auto text-gold" size={40} strokeWidth={1.3} />
        <h1 className="title-1 mt-4">Your cart</h1>
        <p className="mt-2 text-stone">Log in with your hotel account to add competition classes to your cart.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/login/?next=/cart/" className="btn-dark">Log in</Link><Link href="/competition" className="btn-outline">Browse classes</Link></div>
      </div>
    );
  }
  const org = byId(db.organizations, session.orgId);
  const usage = slotUsage(db, edition.id);
  const items = (cartOf(db, session.uid)?.items ?? []).map((i) => { const cls = byId(db.classes, i.classId)!; return { ...i, id: i.classId, class: { ...cls, category: byId(db.categories, cls.categoryId)! } }; }).filter((i) => i.class).sort((a, b) => a.class.code.localeCompare(b.class.code));
  const member = org?.isMember ?? false;
  const lines: CartLine[] = items.map((i) => ({
    id: i.id, quantity: i.quantity, code: i.class.code, name: L(i.class, "name"), category: L(i.class.category, "name"),
    fee: member ? i.class.feeMember : i.class.feeNonMember,
    team: i.class.entryType === "TEAM" ? `Team of ${i.class.minTeamSize}${i.class.maxTeamSize > i.class.minTeamSize ? `–${i.class.maxTeamSize}` : ""}` : "Individual",
    max: i.class.maxEntriesPerOrg ?? 9, left: Math.max(0, i.class.slotLimit - (usage[i.classId] ?? 0)),
  }));
  const entries = lines.reduce((a, l) => a + l.quantity, 0);
  const total = lines.reduce((a, l) => a + l.fee * l.quantity, 0);
  const saving = member ? items.reduce((a, i) => a + (i.class.feeNonMember - i.class.feeMember) * i.quantity, 0) : 0;
  const blocked = lines.some((l) => l.left < l.quantity);

  return (
    <div className="container-x py-14 pb-28 lg:py-20">
      <ol className="mb-10 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-stone" aria-label="Progress">
        <li className="text-ink">01 Cart</li><li className="h-px w-8 bg-line-strong" /><li>02 Checkout</li><li className="h-px w-8 bg-line-strong" /><li>03 Payment</li>
      </ol>
      <p className="eyebrow">CM{edition.year} registration</p>
      <h1 className="title-1 mt-4">Your cart</h1>
      {!lines.length ? (
        <div className="mt-12 border border-dashed border-line-strong bg-white p-16 text-center">
          <p className="text-stone">Your cart is empty.</p>
          <Link href="/competition" className="btn-dark mt-5">Browse classes</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <CartLines lines={lines} />
            <p className="mt-4 flex items-start gap-2 text-xs text-stone"><Info size={14} className="mt-px shrink-0" /> Slots are reserved when you submit your application (held for 30 minutes while payment is pending).</p>
          </div>
          <aside className="tone-dark h-fit p-8 lg:sticky lg:top-28">
            <h2 className="eyebrow-light">Order summary</h2>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-ivory/55">Organisation</dt><dd className="text-right font-medium text-ivory">{org?.name ?? "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-ivory/55">Entries</dt><dd>{entries}</dd></div>
              <div className="flex justify-between"><dt className="text-ivory/55">Pricing</dt><dd>{member ? "Member rate" : "Non-member rate"}</dd></div>
              {saving > 0 && <div className="flex justify-between text-[#a9cfb5]"><dt>Member savings</dt><dd>−{rm(saving)}</dd></div>}
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-white/15 pt-6">
              <span className="caption text-ivory/55!">Total</span><span className="numeral text-4xl">{rm(total)}</span>
            </div>
            {blocked ? (
              <button className="btn-primary mt-8 w-full" disabled>Adjust quantities to continue</button>
            ) : (
              <Link href="/checkout" className="btn-gold mt-8 w-full">Proceed to checkout <ArrowRight size={16} /></Link>
            )}
            <Link href="/competition" className="mt-4 block text-center text-xs uppercase tracking-[0.16em] text-ivory/55 hover:text-ivory">Continue browsing</Link>
          </aside>
          {/* mobile sticky bar */}
          <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-line bg-white px-5 py-3 shadow-2xl lg:hidden">
            <div><p className="text-xs text-stone">{entries} entries</p><p className="numeral text-2xl">{rm(total)}</p></div>
            <Link href="/checkout" className="btn-primary" aria-disabled={blocked}>Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}
