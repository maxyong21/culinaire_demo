import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { fmtDate } from "@/lib/format";
import { PageHero } from "@/components/site/PageHero";
import { cn } from "@/lib/format";
import { MapPin } from "lucide-react";

export const metadata = { title: "Schedule" };

const TYPE_STYLE: Record<string, string> = {
  COMPETITION: "border-chilli",
  CEREMONY: "border-gold",
  TALK: "border-pandan",
  BREAK: "border-stone/40",
};

export default async function SchedulePage() {
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const items = await db.scheduleItem.findMany({ where: { editionId: e.id }, orderBy: [{ day: "asc" }, { startTime: "asc" }], include: { category: true } });
  const days = [...new Map(items.map((i) => [i.day.toISOString(), i.day])).values()];
  return (
    <>
      <PageHero eyebrow={`CM${e.year}`} title={t("programme")} subtitle={`${e.venueName} · four days of competition, masterclasses and the Awards Gala Night.`} image="/seed/p06.jpg" />
      <div className="container-x py-14">
        <div className="mb-8 flex flex-wrap gap-4 text-xs">
          {[["COMPETITION", "Competition"], ["CEREMONY", "Ceremony"], ["TALK", "Masterclass / talk"], ["BREAK", "Registration"]].map(([k, l]) => (
            <span key={k} className="flex items-center gap-2"><span className={cn("h-3 w-3 border-l-4", TYPE_STYLE[k])} />{l}</span>
          ))}
        </div>
        <div className="grid gap-10 lg:grid-cols-4">
          {days.map((d, i) => (
            <section key={d.toISOString()} aria-labelledby={`day-${i}`}>
              <h2 id={`day-${i}`} className="border-b border-ink pb-3">
                <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep">Day {i + 1}</span>
                <span className="font-display text-2xl">{fmtDate(d, { weekday: "long", day: "numeric", month: "long" })}</span>
              </h2>
              <ol className="mt-4 space-y-3">
                {items.filter((x) => x.day.getTime() === d.getTime()).map((x) => (
                  <li key={x.id} className={cn("border-l-4 bg-white p-4 shadow-sm", TYPE_STYLE[x.type])}>
                    <p className="font-mono text-xs text-stone">{x.startTime} – {x.endTime}</p>
                    <p className="mt-1 font-medium leading-snug">{L(x, "title")}</p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-stone"><MapPin size={12} /> {x.location}{x.category && ` · ${L(x.category, "name")}`}</p>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <p className="mt-10 text-xs text-stone">Programme subject to change. Competitor call times are listed in each class rule book.</p>
      </div>
    </>
  );
}
