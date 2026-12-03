import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, FileText, Mail } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rm, fmtDateTime } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";
import { cancelOrderAction, switchToInvoiceAction } from "@/app/actions/shop";
import { StatusBadge } from "@/components/ui/Badge";

export const metadata = { title: "Order status" };

export default async function ResultPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const s = await requireUser(`/checkout/result/${orderNo}`);
  const order = await db.order.findUnique({
    where: { orderNo },
    include: { entries: { include: { class: true, members: { include: { participant: true } } } }, payments: { orderBy: { createdAt: "desc" } }, edition: true },
  });
  if (!order || (order.userId !== s.uid && s.role !== "ADMIN")) notFound();
  const pay = order.payments[0];
  const failed = order.status === "PENDING_PAYMENT" && pay?.status === "FAILED";
  const invoice = order.paymentMethod === "INVOICE";

  return (
    <div className="container-x max-w-3xl! py-16 lg:py-24">
      <div className="overflow-hidden border border-line bg-white shadow-[0_30px_60px_-40px_rgba(17,16,14,0.45)]">
        <div className={failed ? "border-b border-line bg-chilli/[0.05] px-8 py-12 text-center" : "tone-dark px-8 py-12 text-center"}>
          {failed ? <XCircle className="mx-auto text-chilli" size={46} strokeWidth={1.2} /> : <CheckCircle2 className="mx-auto text-gold-light" size={46} strokeWidth={1.2} />}
          <h1 className="title-1 mx-auto mt-6 max-w-xl">{failed ? "Payment unsuccessful" : invoice ? "Application submitted" : "Payment successful — application submitted"}</h1>
          <p className={failed ? "mx-auto mt-4 max-w-lg text-sm text-stone" : "mx-auto mt-4 max-w-lg text-sm text-ivory/65"}>
            {failed ? `${pay.failureReason}. Your entries are held for 30 minutes — try again or choose another method.` : invoice ? "Your proforma invoice is ready. Upload proof of payment from My Account once you've transferred." : "The secretariat will review your entries. You'll be notified by email."}
          </p>
          {!failed && <p className="mt-5 inline-flex items-center gap-1.5 text-xs text-ivory/50"><Mail size={13} /> Confirmation sent to {order.billingEmail} (demo mailbox)</p>}
        </div>
        <div className="p-7 sm:p-10">
          <dl className="grid grid-cols-2 gap-6 border-b border-line pb-8 text-sm sm:grid-cols-4">
            <div><dt className="caption">Order no.</dt><dd className="font-mono font-semibold">{order.orderNo}</dd></div>
            <div><dt className="caption">Date</dt><dd>{fmtDateTime(order.createdAt)}</dd></div>
            <div><dt className="caption">Method</dt><dd>{PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]?.short}{pay?.channel ? ` · ${pay.channel}` : ""}</dd></div>
            <div><dt className="caption">Status</dt><dd><StatusBadge kind="order" status={order.status} /></dd></div>
          </dl>
          <table className="mt-8 w-full text-sm">
            <thead><tr className="border-b border-line text-left text-[10.5px] uppercase tracking-[0.16em] text-stone"><th className="pb-2">Class</th><th className="pb-2">Competitor(s)</th><th className="pb-2 text-right">Fee</th></tr></thead>
            <tbody>
              {order.entries.map((e) => (
                <tr key={e.id} className="border-b border-line/70">
                  <td className="py-4"><span className="mr-2 font-mono text-[11px] text-gold-deep">{e.class.code}</span> {e.class.nameEn}</td>
                  <td className="py-4 text-stone">{e.members.map((m) => m.participant.fullName).join(", ")}</td>
                  <td className="whitespace-nowrap py-4 text-right tabular-nums">{rm(e.fee)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={2} className="caption pt-6">Total</td><td className="numeral whitespace-nowrap pt-6 text-right text-3xl">{rm(order.total)}</td></tr></tfoot>
          </table>

          {invoice && !failed && (
            <div className="callout mt-8 p-5!">
              <p className="flex items-center gap-2 font-semibold"><FileText size={16} /> Proforma invoice</p>
              <p className="mt-2">Transfer <b>{rm(order.total)}</b> to <b>Culinaire Malaysia (Demo)</b>, Demo Bank Berhad, A/C 5140-1234-5678. Reference: <b className="font-mono">{order.orderNo}</b>.</p>
            </div>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            {failed ? (
              <>
                <Link href={`/checkout/pay/${order.orderNo}`} className="btn-primary">Retry payment</Link>
                <form action={switchToInvoiceAction.bind(null, order.orderNo)}><button className="btn-outline">Pay by invoice instead</button></form>
                <form action={cancelOrderAction.bind(null, order.orderNo)}><button className="btn-outline text-chilli!">Cancel order</button></form>
              </>
            ) : (
              <>
                <Link href={`/account/orders/${order.orderNo}`} className="btn-dark">{invoice ? "Upload proof of payment" : "Track application"}</Link>
                <Link href="/competition" className="btn-outline">Register more classes</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
