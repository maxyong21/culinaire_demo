import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, QrCode } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rm, fmtDateTime } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";
import { StatusBadge } from "@/components/ui/Badge";
import { ProofUpload } from "@/components/shop/ProofUpload";

export default async function OrderDetail({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const s = await requireUser(`/account/orders/${orderNo}`);
  const o = await db.order.findUnique({
    where: { orderNo },
    include: { entries: { include: { class: true, members: { include: { participant: true } } } }, payments: { orderBy: { createdAt: "desc" } }, edition: true, organization: true },
  });
  if (!o || o.userId !== s.uid) notFound();
  const pay = o.payments[0];
  const needsProof = o.paymentMethod === "INVOICE" && pay?.status === "AWAITING_VERIFICATION";

  return (
    <div>
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-stone hover:text-ink"><ChevronLeft size={16} /> Dashboard</Link>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-3xl">Order <span className="font-mono">{o.orderNo}</span></h1>
        <StatusBadge kind="order" status={o.status} />
      </div>
      <p className="mt-1 text-sm text-stone">{o.edition.name} · placed {fmtDateTime(o.createdAt)}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        <div className="card p-5 md:col-span-2">
          <h2 className="font-display text-xl">Entries</h2>
          <ul className="mt-4 divide-y divide-sand">
            {o.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <span className="rounded-sm bg-ink px-2 py-0.5 font-mono text-[11px] text-gold-light">{e.class.code}</span>
                <span className="min-w-40 flex-1">{e.class.nameEn}<span className="block text-xs text-stone">{e.members.map((m) => m.participant.fullName).join(", ")}</span>{e.rejectionReason && <span className="block text-xs text-chilli">Reason: {e.rejectionReason}</span>}</span>
                {e.entryNo && <span className="font-mono text-xs">{e.entryNo}</span>}
                <StatusBadge kind="entry" status={e.status} />
                {e.status === "APPROVED" && <Link href={`/account/entries/${e.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-gold-deep"><QrCode size={14} /> Pass</Link>}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-xl">Payment</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-stone">Method</dt><dd>{PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS]?.short}</dd></div>
            <div className="flex justify-between"><dt className="text-stone">Status</dt><dd>{pay && <StatusBadge kind="payment" status={pay.status} />}</dd></div>
            {pay?.gatewayRef && <div className="flex justify-between"><dt className="text-stone">Ref</dt><dd className="font-mono text-xs">{pay.gatewayRef}</dd></div>}
            <div className="flex justify-between border-t border-sand pt-2"><dt className="font-semibold">Total</dt><dd className="font-display text-xl">{rm(o.total)}</dd></div>
          </dl>
          {o.status === "PENDING_PAYMENT" && <Link href={`/checkout/pay/${o.orderNo}`} className="btn-primary mt-4 w-full">Complete payment</Link>}
        </div>
      </div>

      {needsProof && (
        <div className="mt-6 border-l-2 border-gold bg-[#fbf3e2] p-5">
          <h2 className="font-display text-xl">Proof of payment</h2>
          <p className="mt-1 text-sm text-ink-soft">Transfer {rm(o.total)} to <b>Culinaire Malaysia (Demo)</b> · Demo Bank 5140-1234-5678 · ref <b className="font-mono">{o.orderNo}</b>, then upload the bank slip (PNG/JPG/PDF, max 2 MB).</p>
          {pay?.proofUrl ? (
            <p className="mt-3 text-sm text-pandan">✓ Proof received — awaiting verification by the secretariat. You can upload a replacement below.</p>
          ) : null}
          <div className="mt-4"><ProofUpload orderNo={o.orderNo} /></div>
        </div>
      )}
    </div>
  );
}
