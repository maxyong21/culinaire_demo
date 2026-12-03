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
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-stone hover:text-ink print:hidden"><ChevronLeft size={16} /> Dashboard</Link>
      <div className="mx-auto mt-6 max-w-md overflow-hidden border border-sand bg-white shadow-xl">
        <div className="bg-ink p-6 text-white">
          <Logo light />
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-gold-light">Competitor Entry Pass</p>
          <p className="mt-1 font-display text-3xl">{e.entryNo}</p>
        </div>
        <div className="p-6">
          <p className="eyebrow">{e.class.category.nameEn}</p>
          <h1 className="mt-1 font-display text-2xl">{e.class.code} · {e.class.nameEn}</h1>
          <ul className="mt-4 space-y-1 text-sm">{e.members.map((m) => <li key={m.participantId}>{m.participant.fullName}{m.isCaptain && e.members.length > 1 ? " (captain)" : ""}</li>)}</ul>
          <p className="mt-1 text-sm text-stone">{e.order.organization.name}</p>
          <div className="my-6 flex justify-center border-y border-dashed border-sand py-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qr} alt={`QR code for entry ${e.entryNo}`} width={200} height={200} />
          </div>
          <div className="space-y-2 text-sm text-stone">
            <p className="flex items-center gap-2"><CalendarDays size={15} className="text-gold" /> {fmtRange(e.order.edition.startDate, e.order.edition.endDate)}</p>
            <p className="flex items-center gap-2"><MapPin size={15} className="text-gold" /> {e.order.edition.venueName}</p>
          </div>
          <p className="mt-4 text-xs text-stone">Present this pass with your IC at competitor registration. Scanned at the kitchen entrance.</p>
        </div>
      </div>
      <div className="mt-6 text-center print:hidden"><PrintButton /></div>
    </div>
  );
}
