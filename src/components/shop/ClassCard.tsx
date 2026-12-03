import Link from "next/link";
import { Users, User, Clock } from "lucide-react";
import { rm } from "@/lib/format";
import { SlotMeter } from "@/components/site/SlotMeter";
import { AddToCart } from "./AddToCart";

type Cls = {
  id: string; code: string; nameEn: string; nameMs: string; entryType: string; minTeamSize: number; maxTeamSize: number;
  feeMember: number; feeNonMember: number; slotLimit: number; durationMins: number; isOpen: boolean; maxEntriesPerOrg: number | null;
};

export function ClassCard({ c, used, regOpen, name, labels }: {
  c: Cls; used: number; regOpen: boolean; name: string;
  labels: { add: string; full: string; slotsLeft: string; member: string; nonMember: string; team: string; individual: string };
}) {
  const full = used >= c.slotLimit;
  const team = c.entryType === "TEAM";
  return (
    <article className="group flex flex-col border border-line bg-white p-6 transition duration-300 hover:border-line-strong hover:shadow-[0_22px_44px_-28px_rgba(17,16,14,0.4)]">
      <div className="flex items-center justify-between gap-3">
        <span className="code-tag">{c.code}</span>
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone">
          {team ? <Users size={12} aria-hidden /> : <User size={12} aria-hidden />}
          {team ? `${labels.team} · ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""}` : labels.individual}
        </span>
      </div>
      <h3 className="mt-6 min-h-[3.2rem] font-display text-[1.35rem] leading-snug" style={{ fontVariationSettings: '"opsz" 48' }}>
        <Link href={`/competition/class/${c.code}`} className="transition hover:text-gold-deep">{name}</Link>
      </h3>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-stone"><Clock size={12} aria-hidden /> {c.durationMins ? `${c.durationMins}-minute practical` : "Static display"}</p>
      <div className="mt-6 flex items-end justify-between border-t border-line pt-5">
        <div>
          <p className="caption">{labels.member}</p>
          <p className="numeral mt-1 whitespace-nowrap text-[1.7rem] leading-none">{rm(c.feeMember)}</p>
        </div>
        <p className="text-right text-xs text-stone">{labels.nonMember}<br /><span className="whitespace-nowrap font-medium text-ink-soft">{rm(c.feeNonMember)}</span></p>
      </div>
      <div className="mt-5"><SlotMeter used={used} limit={c.slotLimit} leftLabel={labels.slotsLeft} fullLabel={labels.full} /></div>
      <div className="mt-6 flex-1" />
      <AddToCart
        classId={c.id}
        compact
        label={labels.add}
        disabled={!regOpen || full || !c.isOpen}
        disabledLabel={full ? labels.full : !c.isOpen ? "Class closed" : "Registration closed"}
      />
    </article>
  );
}
