import Link from "next/link";
import { Mail, MapPin, ArrowRight } from "lucide-react";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { fmtRange, ordinal } from "@/lib/format";
import { Logo } from "./Logo";

const SOCIAL = [
  ["Facebook", "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"],
  ["Instagram", "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5a1 1 0 100 2 1 1 0 000-2z"],
  ["YouTube", "M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5 3z"],
] as const;

export async function Footer() {
  const [{ t }, e] = await Promise.all([getT(), getActiveEdition()]);
  const cols = [
    { title: t("nav_competition"), links: [["/competition", t("categories")], ["/schedule", t("nav_schedule")], ["/judges", t("nav_judges")], ["/rules", t("nav_rules")]] },
    { title: "Heritage", links: [["/hall-of-fame", t("nav_hof")], ["/editions", t("nav_archive")], ["/news", t("nav_news")], ["/about", t("nav_about")]] },
    { title: "Participate", links: [["/register", "Create organisation account"], ["/account", t("my_account")], ["/tickets", t("buy_ticket")], ["/sponsors", t("nav_sponsors")], ["/contact", t("nav_contact")]] },
  ];
  return (
    <footer className="tone-dark">
      {e && (
        <div className="border-b border-white/10">
          <div className="container-x flex flex-col gap-8 py-14 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow-light">{ordinal(e.ordinal)} {t("edition_label")} · {fmtRange(e.startDate, e.endDate)}</p>
              <p className="display mt-4 max-w-2xl text-ivory">Culinaire Malaysia <em className="font-normal italic text-gold-light">{e.year}</em></p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/competition" className="btn-gold">{t("register_compete")} <ArrowRight size={14} /></Link>
              <Link href="/tickets" className="btn-ghost-light">{t("buy_ticket")}</Link>
            </div>
          </div>
        </div>
      )}
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/65">
            The biennial culinary competition of Malaysia&apos;s hotel industry, held since 1993 — where chefs, pâtissiers, bartenders and baristas compete for national recognition.
          </p>
          {e && (
            <ul className="mt-7 space-y-2.5 text-sm text-ivory/65">
              <li className="flex items-start gap-3"><MapPin size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden /> {e.venueName}</li>
              <li className="flex items-center gap-3"><Mail size={15} className="text-gold" aria-hidden /> secretariat@demo.culinaire.my</li>
            </ul>
          )}
          <div className="mt-7 flex gap-2.5">
            {SOCIAL.map(([label, d]) => (
              <a key={label} href="#" aria-label={label} className="flex h-9 w-9 items-center justify-center border border-white/15 text-ivory/70 transition hover:border-gold hover:text-gold-light">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-gold-light">{c.title}</h3>
            <ul className="mt-6 space-y-3 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="text-ivory/70 transition hover:text-ivory">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-[11.5px] text-ivory/55 md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} Culinaire Malaysia · Website redesign prototype · all organisations, people and results shown are fictional demo data.</p>
          <p>Photography via Unsplash (free licence) · placeholder logo &amp; partner marks</p>
        </div>
      </div>
    </footer>
  );
}
