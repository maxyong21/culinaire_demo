import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";
import { ContactForm } from "@/components/site/ContactForm";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const e = await getActiveEdition();
  return (
    <>
      <PageHero variant="minimal" eyebrow="Secretariat" title="Contact" subtitle="Questions about registration, partnership, tickets or media — the secretariat is here to help." />
      <div className="container-x grid gap-16 py-14 lg:grid-cols-[1fr_1.2fr] lg:py-20">
        <div>
          <ul className="border-t border-line">
            {[
              [MapPin, "Venue", `${e?.venueName ?? ""}, ${e?.venueAddress ?? ""}`],
              [Mail, "Email", "secretariat@demo.culinaire.my"],
              [Phone, "Telephone", "+60 3-0000 0000 (demo)"],
            ].map(([Icon, k, v]) => {
              const I = Icon as typeof Mail;
              return (
                <li key={k as string} className="flex gap-5 border-b border-line py-6">
                  <I size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={1.5} />
                  <div><p className="caption">{k as string}</p><p className="mt-1.5">{v as string}</p></div>
                </li>
              );
            })}
          </ul>
          <div className="callout mt-10">Looking for competition rules or the FAQ? <Link href="/rules" className="font-semibold text-gold-deep underline-offset-4 hover:underline">Rules &amp; FAQ →</Link></div>
        </div>
        <ContactForm />
      </div>
    </>
  );
}
