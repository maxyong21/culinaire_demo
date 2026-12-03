import { Mail, MapPin, Phone } from "lucide-react";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata = { title: "Contact & FAQ" };

const FAQ = [
  ["Who can compete?", "Chefs, pastry chefs, bartenders and baristas working in hotels and restaurants in Malaysia, plus students from registered culinary institutions (Young Chef Challenge)."],
  ["Can one hotel register several competitors in one go?", "Yes. Add classes to your cart, assign competitors from your team roster, and pay once — by FPX, card, e-wallet or by invoice."],
  ["What happens when a class is full?", "Each class has a fixed number of slots. Once full, the class shows “Fully booked”. Slots are released if an application is rejected or unpaid after 30 minutes."],
  ["How do we pay by invoice?", "Choose “Pay by Invoice” at checkout, transfer the amount, then upload your bank slip under My Account. The secretariat verifies and approves your entries."],
  ["How much are visitor tickets?", "RM15 for general admission and RM10 for students (valid student ID required). Buy online and show the QR code at the entrance."],
];

export default async function ContactPage() {
  const e = await getActiveEdition();
  return (
    <>
      <PageHero eyebrow="Get in touch" title="Contact & FAQ" image="/seed/p18.jpg" />
      <div className="container-x grid gap-14 py-16 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">Frequently asked questions</h2>
          <div className="mt-6 divide-y divide-sand border-y border-sand">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none justify-between font-medium">{q}<span className="text-gold transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm text-stone">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 space-y-3 text-sm">
            <p className="flex items-start gap-3"><MapPin size={18} className="text-gold" /> {e?.venueName}, {e?.venueAddress}</p>
            <p className="flex items-center gap-3"><Mail size={18} className="text-gold" /> secretariat@demo.culinaire.my</p>
            <p className="flex items-center gap-3"><Phone size={18} className="text-gold" /> +60 3-0000 0000 (demo)</p>
          </div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
