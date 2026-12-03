import Image from "next/image";
import { CalendarDays, MapPin, Clock } from "lucide-react";
import { getActiveEdition } from "@/server/edition";
import { fmtRange } from "@/lib/format";
import { TicketForm } from "@/components/shop/TicketForm";

export const metadata = { title: "Visitor Tickets" };

export default async function TicketsPage() {
  const e = await getActiveEdition();
  if (!e) return null;
  return (
    <div className="container-x grid gap-12 py-14 lg:grid-cols-2">
      <div>
        <p className="eyebrow">CM{e.year} · Visitors</p>
        <h1 className="h-display mt-3 text-5xl">Watch Malaysia&apos;s best chefs compete — live</h1>
        <p className="mt-5 text-stone">Four days of live cooking, sugar and chocolate showpieces, cocktail flair, latte art and masterclasses. Skip the queue: buy online and scan your QR at the door.</p>
        <ul className="mt-8 space-y-3 text-sm">
          <li className="flex items-center gap-3"><CalendarDays size={18} className="text-gold" /> {fmtRange(e.startDate, e.endDate)}</li>
          <li className="flex items-center gap-3"><Clock size={18} className="text-gold" /> 10:00 – 18:00 daily</li>
          <li className="flex items-center gap-3"><MapPin size={18} className="text-gold" /> {e.venueName}</li>
        </ul>
        <div className="relative mt-10 aspect-[16/9]"><Image src="/seed/p29.jpg" alt="Visitors enjoying food at a busy venue" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
      </div>
      <div className="lg:pt-10"><TicketForm priceGeneral={e.ticketPriceGeneral} priceStudent={e.ticketPriceStudent} /></div>
    </div>
  );
}
