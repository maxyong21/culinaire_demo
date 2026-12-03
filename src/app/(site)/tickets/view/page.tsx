"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId } from "@/lib/demo/queries";
import { fmtRange, rm } from "@/lib/format";
import { qrDataUrl } from "@/lib/qr";
import { PrintButton } from "@/components/ui/PrintButton";

export default function TicketView() {
  const orderNo = useSearchParams().get("no") ?? "";
  const { db } = useApp();
  const o0 = db.ticketOrders.find((x) => x.orderNo === orderNo);
  const tickets = o0 ? db.tickets.filter((t) => t.ticketOrderId === o0.id) : [];
  const [qrs, setQrs] = useState<string[]>([]);
  const key = tickets.map((t) => t.qrToken).join();
  useEffect(() => { Promise.all(key.split(",").filter(Boolean).map((tok) => qrDataUrl(`CM-TICKET:${tok}`))).then(setQrs); }, [key]);
  if (!o0 || o0.status !== "PAID") return <div className="container-x py-28 text-center"><h1 className="title-1">Not found</h1><Link href="/" className="btn-dark mt-8">Home</Link></div>;
  const o = { ...o0, tickets, edition: byId(db.editions, o0.editionId)! };
  return (
    <div className="container-x max-w-5xl! py-16 lg:py-24">
      <div className="text-center print:hidden">
        <CheckCircle2 size={42} className="mx-auto text-pandan" strokeWidth={1.2} />
        <p className="eyebrow mt-6">Order {o.orderNo}</p>
        <h1 className="title-1 mt-4">You&apos;re going to CM{o.edition.year}</h1>
        <p className="mt-3 text-sm text-stone">{o.tickets.length} ticket{o.tickets.length > 1 ? "s" : ""} · {rm(o.total)} · confirmation emailed to {o.buyerEmail} (demo)</p>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {o.tickets.map((t, i) => (
          <div key={t.id} className="flex overflow-hidden bg-charcoal-deep text-ivory shadow-[0_24px_48px_-30px_rgba(17,16,14,0.6)] print:break-inside-avoid">
            <div className="flex-1 p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light">Culinaire Malaysia {o.edition.year}</p>
              <p className="title-2 mt-4">{t.type === "STUDENT" ? "Student" : "General"}<br /><span className="italic text-ivory/70">admission</span></p>
              <p className="mt-6 text-xs text-ivory/60">{o.buyerName}</p>
              <p className="mt-1 text-xs text-ivory/60">{fmtRange(o.edition.startDate, o.edition.endDate)} · {o.edition.venueName}</p>
              <p className="mt-5 font-mono text-[10px] tracking-wider text-ivory/40">No. {String(i + 1).padStart(2, "0")} · {t.qrToken.slice(-8).toUpperCase()}</p>
            </div>
            <div className="flex items-center border-l-2 border-dashed border-white/20 bg-white p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrs[i]} alt={`Ticket ${i + 1} QR code`} width={128} height={128} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-12 text-center print:hidden"><PrintButton label="Print / save tickets" /></div>
    </div>
  );
}
