"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, CalendarDays, MapPin } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, orderFull } from "@/lib/demo/queries";
import { fmtRange } from "@/lib/format";
import { qrDataUrl } from "@/lib/qr";
import { Logo } from "@/components/site/Logo";
import { PrintButton } from "@/components/ui/PrintButton";

export default function EntryPass() {
  const id = useSearchParams().get("id") ?? "";
  const { db, session: s } = useApp();
  const raw = byId(db.entries, id);
  const [qr, setQr] = useState("");
  const token = raw?.qrToken;
  useEffect(() => { if (token) qrDataUrl(`CM-ENTRY:${token}`).then(setQr); }, [token]);
  const ord = raw ? byId(db.orders, raw.orderId) : undefined;
  if (!raw || !ord || (ord.userId !== s?.uid && s?.role !== "ADMIN") || raw.status !== "APPROVED") return <div className="py-20 text-center"><h1 className="title-2">Pass not available</h1><Link href="/account" className="btn-dark mt-6">Dashboard</Link></div>;
  const full = orderFull(db, ord);
  const en = full.entries.find((x) => x.id === raw.id)!;
  const e = { ...en, class: { ...en.class, category: byId(db.categories, en.class.categoryId)! }, order: full };
  return (
    <div>
      <Link href="/account" className="btn-link print:hidden"><ChevronLeft size={14} /> Dashboard</Link>
      <div className="mx-auto mt-10 max-w-[420px] overflow-hidden bg-white shadow-[0_40px_80px_-40px_rgba(17,16,14,0.55)] ring-1 ring-line">
        <div className="tone-dark relative overflow-hidden px-8 pb-8 pt-7">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full border border-gold/25" aria-hidden />
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full border border-gold/15" aria-hidden />
          <Logo light />
          <p className="mt-10 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-light">Competitor credential · CM{e.order.edition.year}</p>
          <p className="numeral mt-3 text-5xl text-ivory">{e.entryNo}</p>
        </div>
        <div className="h-1 bg-gradient-to-r from-gold-deep via-gold-light to-gold-deep" aria-hidden />
        <div className="px-8 py-7">
          <p className="eyebrow">{e.class.category.nameEn}</p>
          <h1 className="title-3 mt-2">{e.class.nameEn}</h1>
          <p className="font-mono text-[11px] text-stone">{e.class.code}</p>
          <ul className="mt-5 space-y-1 border-t border-line pt-5 text-[15px] font-medium">{e.members.map((m) => <li key={m.participantId}>{m.participant.fullName}{m.isCaptain && e.members.length > 1 ? <span className="ml-1.5 text-xs font-normal text-stone">captain</span> : ""}</li>)}</ul>
          <p className="mt-1 text-sm text-stone">{e.order.organization.name}</p>
          <div className="my-7 flex justify-center border-y border-dashed border-line-strong py-7">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {qr && <img src={qr} alt={`QR code for entry ${e.entryNo}`} width={190} height={190} />}
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs text-stone">
            <p className="flex items-start gap-2"><CalendarDays size={14} className="mt-px shrink-0 text-gold" /> {fmtRange(e.order.edition.startDate, e.order.edition.endDate)}</p>
            <p className="flex items-start gap-2"><MapPin size={14} className="mt-px shrink-0 text-gold" /> {e.order.edition.venueName}</p>
          </div>
          <p className="mt-6 border-t border-line pt-4 text-[11px] leading-relaxed text-stone">Present this pass with your IC at competitor registration. Scanned at the kitchen entrance.</p>
        </div>
      </div>
      <div className="mt-10 text-center print:hidden"><PrintButton /></div>
    </div>
  );
}
