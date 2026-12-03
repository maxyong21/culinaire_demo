import Link from "next/link";
import { redirect } from "next/navigation";
import { QrCode, ArrowRight, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getActiveEdition } from "@/server/edition";
import { rm, fmtDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/Badge";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const s = await requireUser("/account");
  if (s.role === "ADMIN") redirect("/admin");
  const e = await getActiveEdition();
  const orders = await db.order.findMany({
    where: { userId: s.uid },
    orderBy: { createdAt: "desc" },
    include: { entries: { include: { class: true, members: { include: { participant: true } } } }, payments: { orderBy: { createdAt: "desc" }, take: 1 }, edition: true },
  });
  const entries = orders.filter((o) => o.status !== "CANCELLED").flatMap((o) => o.entries.map((en) => ({ ...en, order: o })));
  const stats = {
    total: entries.length,
    approved: entries.filter((x) => x.status === "APPROVED").length,
    pending: entries.filter((x) => x.status === "PENDING").length,
    spend: orders.filter((o) => ["SUBMITTED", "APPROVED", "PARTIALLY_APPROVED"].includes(o.status)).reduce((a, o) => a + o.total, 0),
  };
  const actions = orders.filter((o) => (o.status === "PENDING_PAYMENT") || (o.paymentMethod === "INVOICE" && o.payments[0]?.status === "AWAITING_VERIFICATION" && !o.payments[0]?.proofUrl));

  return (
    <div>
      <p className="eyebrow">CM{e?.year}</p>
      <h1 className="h-display mt-1 text-4xl">Dashboard</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[["Entries", stats.total], ["Approved", stats.approved], ["In review", stats.pending], ["Fees", rm(stats.spend)]].map(([k, v]) => (
          <div key={k as string} className="card p-5"><p className="text-xs uppercase tracking-wider text-stone">{k}</p><p className="mt-1 font-display text-3xl">{v}</p></div>
        ))}
      </div>

      {actions.length > 0 && (
        <div className="mt-6 space-y-2">
          {actions.map((o) => (
            <Link key={o.id} href={o.status === "PENDING_PAYMENT" ? `/checkout/pay/${o.orderNo}` : `/account/orders/${o.orderNo}`} className="flex items-center gap-3 border-l-2 border-chilli bg-red-50 p-4 text-sm hover:bg-red-100/60">
              <AlertCircle size={18} className="shrink-0 text-chilli" />
              <span className="flex-1"><b>{o.orderNo}</b> — {o.status === "PENDING_PAYMENT" ? "payment not completed" : "upload your proof of payment"}</span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      )}

      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl">My entries</h2>
          <Link href="/competition" className="btn-dark btn-sm">+ Register more</Link>
        </div>
        {entries.length === 0 ? (
          <div className="border border-dashed border-sand bg-white p-10 text-center text-stone">No entries yet. <Link href="/competition" className="font-semibold text-gold-deep">Browse classes →</Link></div>
        ) : (
          <div className="overflow-x-auto border border-sand bg-white">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-cream/60 text-left text-xs uppercase tracking-wider text-stone"><tr><th className="px-4 py-3">Class</th><th className="px-4 py-3">Competitor(s)</th><th className="px-4 py-3">Entry no.</th><th className="px-4 py-3">Status</th><th className="px-4 py-3"></th></tr></thead>
              <tbody className="divide-y divide-sand">
                {entries.map((en) => (
                  <tr key={en.id}>
                    <td className="px-4 py-3"><span className="font-mono text-xs text-gold-deep">{en.class.code}</span> {en.class.nameEn}</td>
                    <td className="px-4 py-3 text-stone">{en.members.map((m) => m.participant.fullName).join(", ")}</td>
                    <td className="px-4 py-3 font-mono text-xs">{en.entryNo ?? "—"}</td>
                    <td className="px-4 py-3">{en.order.status === "PENDING_PAYMENT" ? <StatusBadge kind="order" status="PENDING_PAYMENT" /> : <StatusBadge kind="entry" status={en.status} />}</td>
                    <td className="px-4 py-3 text-right">{en.status === "APPROVED" && <Link href={`/account/entries/${en.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-gold-deep"><QrCode size={14} /> Pass</Link>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 font-display text-2xl">Orders</h2>
        <div className="divide-y divide-sand border border-sand bg-white">
          {orders.length === 0 && <p className="p-6 text-sm text-stone">No orders yet.</p>}
          {orders.map((o) => (
            <Link key={o.id} href={`/account/orders/${o.orderNo}`} className="flex flex-wrap items-center gap-4 p-4 text-sm hover:bg-cream/40">
              <span className="font-mono font-semibold">{o.orderNo}</span>
              <span className="text-stone">{fmtDate(o.createdAt)} · {o.entries.length} entries</span>
              <span className="ml-auto tabular-nums">{rm(o.total)}</span>
              <StatusBadge kind="order" status={o.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
