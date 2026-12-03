import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const SOCIAL = [
  ["Facebook", "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"],
  ["Instagram", "M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5a1 1 0 100 2 1 1 0 000-2z"],
  ["YouTube", "M21.6 7.2a2.5 2.5 0 00-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 002.4 7.2 26 26 0 002 12a26 26 0 00.4 4.8 2.5 2.5 0 001.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 001.8-1.8A26 26 0 0022 12a26 26 0 00-.4-4.8zM10 15V9l5 3z"],
] as const;
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { fmtRange } from "@/lib/format";
import { Logo } from "./Logo";

export async function Footer() {
  const [{ t }, e] = await Promise.all([getT(), getActiveEdition()]);
  const cols = [
    { title: "Competition", links: [["/competition", t("nav_competition")], ["/schedule", t("nav_schedule")], ["/judges", t("nav_judges")], ["/committee", "Committee"], ["/rules", "Rules & Downloads"]] },
    { title: "Discover", links: [["/news", t("nav_news")], ["/hall-of-fame", t("nav_hof")], ["/editions", t("nav_archive")], ["/sponsors", t("nav_sponsors")], ["/about", t("nav_about")]] },
    { title: "Participate", links: [["/register", "Create hotel account"], ["/account", t("my_account")], ["/tickets", t("nav_tickets")], ["/contact", t("nav_contact")]] },
  ];
  return (
    <footer className="bg-ink text-white/70">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">
            Malaysia&apos;s premier biennial culinary competition for hotel professionals and culinary students, {t("since").toLowerCase()}.
          </p>
          {e && (
            <div className="mt-6 space-y-2 text-sm">
              <p className="flex items-start gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden /> {e.venueName}, {fmtRange(e.startDate, e.endDate)}</p>
              <p className="flex items-center gap-2"><Mail size={16} className="text-gold" aria-hidden /> secretariat@demo.culinaire.my</p>
              <p className="flex items-center gap-2"><Phone size={16} className="text-gold" aria-hidden /> +60 3-0000 0000 (demo)</p>
            </div>
          )}
          <div className="mt-6 flex gap-3">
            {SOCIAL.map(([label, d]) => (
              <a key={label} href="#" aria-label={label} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 transition hover:border-gold hover:text-gold">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">{c.title}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {c.links.map(([href, label]) => (
                <li key={href}><Link href={href} className="transition hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Culinaire Malaysia · Website revamp prototype — all data shown is fictional demo data.</p>
          <p>Photography: Unsplash (free licence) · Placeholder sponsor marks</p>
        </div>
      </div>
    </footer>
  );
}
