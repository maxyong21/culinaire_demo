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
    <div className="container-x max-w-3xl! py-14">
      <div className="card overflow-hidden">
        <div className={failed ? "bg-red-50 p-8 text-center" : "bg-[#eef4ef] p-8 text-center"}>
          {failed ? <XCircle className="mx-auto text-chilli" size={52} strokeWidth={1.4} /> : <CheckCircle2 className="mx-auto text-pandan" size={52} strokeWidth={1.4} />}
          <h1 className="mt-4 font-display text-3xl">{failed ? "Payment unsuccessful" : invoice ? "Application submitted" : "Payment successful — application submitted"}</h1>
          <p className="mt-2 text-sm text-stone">
            {failed ? `${pay.failureReason}. Your entries are held for 30 minutes — try again or choose another method.` : invoice ? "Your proforma invoice is ready. Upload proof of payment from My Account once you've transferred." : "The secretariat will review your entries. You'll be notified by email."}
          </p>
          {!failed && <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone"><Mail size={13} /> Confirmation sent to {order.billingEmail} (demo mailbox)</p>}
        </div>
        <div className="p-6 sm:p-8">
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><dt className="text-xs text-stone">Order no.</dt><dd className="font-mono font-semibold">{order.orderNo}</dd></div>
            <div><dt className="text-xs text-stone">Date</dt><dd>{fmtDateTime(order.createdAt)}</dd></div>
            <div><dt className="text-xs text-stone">Method</dt><dd>{PAYMENT_METHODS[order.paymentMethod as keyof typeof PAYMENT_METHODS]?.short}{pay?.channel ? ` · ${pay.channel}` : ""}</dd></div>
            <div><dt className="text-xs text-stone">Status</dt><dd><StatusBadge kind="order" status={order.status} /></dd></div>
          </dl>
          <table className="mt-8 w-full text-sm">
            <thead><tr className="border-b border-sand text-left text-xs uppercase tracking-wider text-stone"><th className="pb-2">Class</th><th className="pb-2">Competitor(s)</th><th className="pb-2 text-right">Fee</th></tr></thead>
            <tbody>
              {order.entries.map((e) => (
                <tr key={e.id} className="border-b border-sand/60">
                  <td className="py-3"><span className="font-mono text-xs text-gold-deep">{e.class.code}</span> {e.class.nameEn}</td>
                  <td className="py-3 text-stone">{e.members.map((m) => m.participant.fullName).join(", ")}</td>
                  <td className="py-3 text-right tabular-nums">{rm(e.fee)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={2} className="pt-4 font-semibold">Total</td><td className="pt-4 text-right font-display text-2xl">{rm(order.total)}</td></tr></tfoot>
          </table>

          {invoice && !failed && (
            <div className="mt-8 border-l-2 border-gold bg-[#fbf3e2] p-5 text-sm">
              <p className="flex items-center gap-2 font-semibold"><FileText size={16} /> Proforma invoice</p>
              <p className="mt-2">Transfer <b>{rm(order.total)}</b> to <b>Culinaire Malaysia (Demo)</b>, Demo Bank Berhad, A/C 5140-1234-5678. Reference: <b className="font-mono">{order.orderNo}</b>.</p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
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
