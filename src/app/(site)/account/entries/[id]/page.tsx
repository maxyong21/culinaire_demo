import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, CalendarDays, MapPin } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtRange } from "@/lib/format";
import { qrDataUrl } from "@/lib/qr";
import { Logo } from "@/components/site/Logo";
import { PrintButton } from "@/components/ui/PrintButton";

export default async function EntryPass({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requireUser(`/account/entries/${id}`);
  const e = await db.entry.findUnique({ where: { id }, include: { class: { include: { category: true } }, order: { include: { edition: true, organization: true } }, members: { include: { participant: true } } } });
  if (!e || (e.order.userId !== s.uid && s.role !== "ADMIN") || e.status !== "APPROVED") notFound();
  const qr = await qrDataUrl(`CM-ENTRY:${e.qrToken}`);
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
            <img src={qr} alt={`QR code for entry ${e.entryNo}`} width={190} height={190} />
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
