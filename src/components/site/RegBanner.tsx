import Link from "next/link";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState } from "@/server/edition";
import { fmtDate } from "@/lib/format";

export async function RegBanner() {
  const [e, { t, locale }] = await Promise.all([getActiveEdition(), getT()]);
  if (!e) return null;
  const st = regState(e);
  const cfg = {
    OPEN: { bg: "bg-pandan", dot: "bg-emerald-300", text: t("reg_open"), sub: `${t("closes_on")} ${fmtDate(e.regClosesAt)}` },
    CLOSING: { bg: "bg-chilli", dot: "bg-amber-300", text: t("reg_closing"), sub: `${t("closes_on")} ${fmtDate(e.regClosesAt)}` },
    UPCOMING: { bg: "bg-ink", dot: "bg-gold", text: t("reg_upcoming"), sub: `${t("opens_on")} ${fmtDate(e.regOpensAt)}` },
    CLOSED: { bg: "bg-stone", dot: "bg-white/60", text: t("reg_closed"), sub: "" },
  }[st];
  const extra = locale === "ms" ? e.bannerMs : e.bannerEn;
  return (
    <div className={`${cfg.bg} text-white`} role="status">
      <div className="container-x flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-xs sm:text-[13px]">
        <span className="inline-flex items-center gap-2 font-semibold">
          <span className={`h-2 w-2 animate-pulse rounded-full ${cfg.dot}`} aria-hidden />
          CM{e.year} · {cfg.text}
        </span>
        {cfg.sub && <span className="text-white/75">{cfg.sub}</span>}
        {extra && st !== "CLOSED" && <span className="hidden text-white/75 md:inline">· {extra}</span>}
        {(st === "OPEN" || st === "CLOSING") && (
          <Link href="/competition" className="font-semibold underline decoration-white/40 underline-offset-4 hover:decoration-white">
            {t("register_compete")} →
          </Link>
        )}
      </div>
    </div>
  );
}
