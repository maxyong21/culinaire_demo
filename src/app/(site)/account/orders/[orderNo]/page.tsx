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
      <Link href="/account" className="btn-link"><ChevronLeft size={14} /> Dashboard</Link>
      <div className="mt-8 flex flex-wrap items-center gap-4 border-b border-line pb-8">
        <h1 className="title-1">Order <span className="font-mono text-[0.7em] tracking-tight">{o.orderNo}</span></h1>
        <StatusBadge kind="order" status={o.status} />
      </div>
      <p className="mt-4 text-sm text-stone">{o.edition.name} · placed {fmtDateTime(o.createdAt)}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="caption mb-3">Entries</h2>
          <ul className="divide-y divide-line border-y border-line">
            {o.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-4 py-5 text-sm">
                <span className="code-tag">{e.class.code}</span>
                <span className="min-w-40 flex-1">{e.class.nameEn}<span className="block text-xs text-stone">{e.members.map((m) => m.participant.fullName).join(", ")}</span>{e.rejectionReason && <span className="block text-xs text-chilli">Reason: {e.rejectionReason}</span>}</span>
                {e.entryNo && <span className="font-mono text-xs">{e.entryNo}</span>}
                <StatusBadge kind="entry" status={e.status} />
                {e.status === "APPROVED" && <Link href={`/account/entries/${e.id}`} className="btn-link text-gold-deep!"><QrCode size={13} /> Pass</Link>}
              </li>
            ))}
          </ul>
        </div>
        <div className="tone-dark h-fit p-7">
          <h2 className="eyebrow-light">Payment</h2>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-ivory/55">Method</dt><dd>{PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS]?.short}</dd></div>
            <div className="flex justify-between"><dt className="text-ivory/55">Status</dt><dd>{pay && <StatusBadge kind="payment" status={pay.status} />}</dd></div>
            {pay?.gatewayRef && <div className="flex justify-between"><dt className="text-ivory/55">Ref</dt><dd className="font-mono text-xs">{pay.gatewayRef}</dd></div>}
            <div className="flex items-baseline justify-between border-t border-white/15 pt-5"><dt className="caption text-ivory/55!">Total</dt><dd className="numeral whitespace-nowrap text-3xl">{rm(o.total)}</dd></div>
          </dl>
          {o.status === "PENDING_PAYMENT" && <Link href={`/checkout/pay/${o.orderNo}`} className="btn-gold mt-6 w-full">Complete payment</Link>}
        </div>
      </div>

      {needsProof && (
        <div className="callout mt-10 p-7!">
          <h2 className="title-3">Proof of payment</h2>
          <p className="mt-2 text-sm text-ink-soft">Transfer {rm(o.total)} to <b>Culinaire Malaysia (Demo)</b> · Demo Bank 5140-1234-5678 · ref <b className="font-mono">{o.orderNo}</b>, then upload the bank slip (PNG/JPG/PDF, max 2 MB).</p>
          {pay?.proofUrl ? (
            <p className="mt-3 text-sm text-pandan">✓ Proof received — awaiting verification by the secretariat. You can upload a replacement below.</p>
          ) : null}
          <div className="mt-6"><ProofUpload orderNo={o.orderNo} /></div>
        </div>
      )}
    </div>
  );
}
