import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { fmtRange, rm } from "@/lib/format";
import { qrDataUrl } from "@/lib/qr";
import { PrintButton } from "@/components/ui/PrintButton";

export const metadata = { title: "Your tickets" };

export default async function TicketView({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const o = await db.ticketOrder.findUnique({ where: { orderNo }, include: { tickets: true, edition: true } });
  if (!o) notFound();
  if (o.status !== "PAID") redirect(`/tickets/pay/${orderNo}`);
  const qrs = await Promise.all(o.tickets.map((t) => qrDataUrl(`CM-TICKET:${t.qrToken}`)));
  return (
    <div className="container-x max-w-4xl! py-14">
      <div className="text-center print:hidden">
        <CheckCircle2 size={48} className="mx-auto text-pandan" strokeWidth={1.4} />
        <h1 className="mt-3 font-display text-4xl">You&apos;re going to CM{o.edition.year}!</h1>
        <p className="mt-2 text-sm text-stone">Order {o.orderNo} · {rm(o.total)} · confirmation emailed to {o.buyerEmail} (demo)</p>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {o.tickets.map((t, i) => (
          <div key={t.id} className="flex overflow-hidden border border-sand bg-white shadow-sm">
            <div className="flex-1 p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-deep">Culinaire Malaysia {o.edition.year}</p>
              <p className="mt-2 font-display text-2xl">{t.type === "STUDENT" ? "Student" : "General"} admission</p>
              <p className="mt-1 text-xs text-stone">{o.buyerName}</p>
              <p className="mt-4 text-xs text-stone">{fmtRange(o.edition.startDate, o.edition.endDate)}<br />{o.edition.venueName}</p>
              <p className="mt-3 font-mono text-[10px] text-stone">#{i + 1} · {t.qrToken.slice(-8).toUpperCase()}</p>
            </div>
            <div className="flex items-center border-l border-dashed border-sand p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrs[i]} alt={`Ticket ${i + 1} QR code`} width={120} height={120} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center print:hidden"><PrintButton label="Print / save tickets" /></div>
    </div>
  );
}
