import Link from "next/link";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState } from "@/server/edition";
import { fmtDate } from "@/lib/format";
import { LocaleSwitch } from "./HeaderClient";

/** Single thin utility bar: edition registration status · demo flag · language. */
export async function RegBanner() {
  const [e, { t, locale }] = await Promise.all([getActiveEdition(), getT()]);
  if (!e) return null;
  const st = regState(e);
  const cfg = {
    OPEN: { dot: "bg-[#7fb08f]", text: t("reg_open"), sub: `${t("closes_on")} ${fmtDate(e.regClosesAt)}` },
    CLOSING: { dot: "bg-chilli", text: t("reg_closing"), sub: `${t("closes_on")} ${fmtDate(e.regClosesAt)}` },
    UPCOMING: { dot: "bg-gold", text: t("reg_upcoming"), sub: `${t("opens_on")} ${fmtDate(e.regOpensAt)}` },
    CLOSED: { dot: "bg-stone", text: t("reg_closed"), sub: "" },
  }[st];
  const extra = locale === "ms" ? e.bannerMs : e.bannerEn;
  return (
    <div className="bg-charcoal-deep text-[11.5px] text-ivory/70" role="status">
      <div className="container-x flex h-9 items-center justify-between gap-4">
        <p className="flex min-w-0 items-center gap-2.5 truncate">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${cfg.dot}`} aria-hidden />
          <span className="font-semibold tracking-[0.08em] text-ivory">CM{e.year}</span>
          <span className="text-ivory/85">{cfg.text}</span>
          {cfg.sub && <span className="hidden sm:inline">· {cfg.sub}</span>}
          {extra && st !== "CLOSED" && <span className="hidden truncate lg:inline">· {extra}</span>}
          {(st === "OPEN" || st === "CLOSING") && (
            <Link href="/competition" className="ml-1 hidden font-semibold text-gold-light hover:text-ivory md:inline">{t("register_compete")} →</Link>
          )}
        </p>
        <div className="flex shrink-0 items-center gap-4">
          {process.env.DEMO_MODE === "true" && <span className="hidden border border-white/15 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-ivory/55 sm:inline">Demo · fictional data</span>}
          <LocaleSwitch locale={locale} light />
        </div>
      </div>
    </div>
  );
}
