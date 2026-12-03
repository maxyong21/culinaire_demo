import { getActiveEdition } from "@/server/edition";
import { fmtRange, rm } from "@/lib/format";
import { IMG } from "@/lib/imagery";
import { TicketForm } from "@/components/shop/TicketForm";
import Image from "next/image";

export const metadata = { title: "Visitor Tickets" };

export default async function TicketsPage() {
  const e = await getActiveEdition();
  if (!e) return null;
  return (
    <div className="grid lg:min-h-[calc(100vh-112px)] lg:grid-cols-2">
      <div className="tone-dark relative flex flex-col justify-end overflow-hidden">
        <Image src={IMG.tickets} alt="A warmly lit bar at a hospitality venue" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="img-cine object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-deep via-charcoal-deep/60 to-charcoal-deep/20" />
        <div className="relative px-6 py-16 sm:px-12 lg:px-16 lg:py-20">
          <p className="eyebrow-light">CM{e.year} · Visitors</p>
          <h1 className="display mt-6 max-w-lg text-ivory">Watch the nation&apos;s best compete — <em className="italic text-gold-light">live</em></h1>
          <p className="lead mt-6 max-w-md text-ivory/70">Live cooking, sugar and chocolate showpieces, cocktail flair, latte art and masterclasses. Buy online and scan your QR at the door.</p>
          <dl className="mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-white/15 pt-6 text-sm">
            <div><dt className="caption text-ivory/50!">Dates</dt><dd className="mt-1.5 text-ivory">{fmtRange(e.startDate, e.endDate)}</dd></div>
            <div><dt className="caption text-ivory/50!">Venue</dt><dd className="mt-1.5 text-ivory">{e.venueName}</dd></div>
            <div><dt className="caption text-ivory/50!">General</dt><dd className="numeral mt-1.5 text-2xl text-ivory">{rm(e.ticketPriceGeneral)}</dd></div>
            <div><dt className="caption text-ivory/50!">Student</dt><dd className="numeral mt-1.5 text-2xl text-ivory">{rm(e.ticketPriceStudent)}</dd></div>
          </dl>
        </div>
      </div>
      <div className="flex items-center bg-ivory px-5 py-14 sm:px-12 lg:px-16">
        <div className="w-full max-w-xl"><TicketForm priceGeneral={e.ticketPriceGeneral} priceStudent={e.ticketPriceStudent} /></div>
      </div>
    </div>
  );
}
