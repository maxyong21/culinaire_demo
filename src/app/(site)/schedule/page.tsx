"use client";
import { MapPin } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, sortBy } from "@/lib/demo/queries";
import { fmtDate, fmtRange, cn } from "@/lib/format";
import { IMG } from "@/lib/imagery";
import { PageHero } from "@/components/site/PageHero";

const TYPE: Record<string, { label: string; dot: string }> = {
  COMPETITION: { label: "Competition", dot: "bg-chilli" },
  CEREMONY: { label: "Ceremony", dot: "bg-gold" },
  TALK: { label: "Masterclass", dot: "bg-pandan" },
  BREAK: { label: "Registration", dot: "bg-stone/50" },
};

export default function SchedulePage() {
  const { t, L, edition: e, db } = useApp();
  const items = sortBy(db.schedule.filter((s) => s.editionId === e.id), (s) => s.day + s.startTime).map((s) => ({ ...s, category: byId(db.categories, s.categoryId) }));
  const days = [...new Set(items.map((i) => i.day))];
  return (
    <>
      <PageHero
        eyebrow={`CM${e.year} · ${fmtRange(e.startDate, e.endDate)}`}
        title={t("programme")}
        subtitle={`${days.length} days at ${e.venueName} — live competition, masterclasses and the awards ceremony.`}
        image={IMG.schedule}
      />
      <div className="container-x py-16 lg:py-24">
        <div className="mb-14 flex flex-wrap gap-x-8 gap-y-3 border-b border-line pb-6">
          {Object.entries(TYPE).map(([k, v]) => (
            <span key={k} className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone"><span className={cn("h-2 w-2 rounded-full", v.dot)} />{v.label}</span>
          ))}
        </div>
        <div className="grid gap-14 lg:grid-cols-4 lg:gap-8">
          {days.map((d, i) => (
            <section key={d} aria-labelledby={`day-${i}`}>
              <h2 id={`day-${i}`} className="border-b border-ink pb-5">
                <span className="eyebrow block">Day {String(i + 1).padStart(2, "0")}</span>
                <span className="title-3 mt-2 block">{fmtDate(d, { weekday: "long" })}</span>
                <span className="text-sm text-stone">{fmtDate(d, { day: "numeric", month: "long", year: "numeric" })}</span>
              </h2>
              <ol className="relative mt-2 border-l border-line">
                {items.filter((x) => x.day === d).map((x) => (
                  <li key={x.id} className="relative py-5 pl-6">
                    <span className={cn("absolute -left-[4.5px] top-[1.65rem] h-2 w-2 rounded-full ring-4 ring-ivory", TYPE[x.type]?.dot)} aria-hidden />
                    <p className="font-mono text-[11px] tracking-wide text-stone">{x.startTime} – {x.endTime}</p>
                    <p className={cn("mt-1.5 leading-snug", x.type === "CEREMONY" ? "font-display text-lg text-gold-deep" : "font-medium")}>{L(x, "title")}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone"><MapPin size={11} /> {x.location}{x.category && ` · ${L(x.category, "name")}`}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <p className="mt-14 text-xs text-stone">Programme subject to change. Competitor call times are listed in each class rule book.</p>
      </div>
    </>
  );
}
