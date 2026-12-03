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
    <article className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/5">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-sm bg-ink px-2 py-1 font-mono text-[11px] font-semibold tracking-wider text-gold-light">{c.code}</span>
        <span className="inline-flex items-center gap-1 text-xs text-stone">
          {team ? <Users size={13} aria-hidden /> : <User size={13} aria-hidden />}
          {team ? `${labels.team} ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""}` : labels.individual}
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl leading-snug">
        <Link href={`/competition/class/${c.code}`} className="hover:text-gold-deep">{name}</Link>
      </h3>
      <p className="mt-1 flex items-center gap-1 text-xs text-stone"><Clock size={12} aria-hidden /> {c.durationMins ? `${c.durationMins} min practical` : "Static display"}</p>
      <div className="mt-4">
        <span className="whitespace-nowrap font-display text-2xl">{rm(c.feeMember)}</span>
        <span className="ml-2 text-xs text-stone">{labels.member.toLowerCase()}</span>
        <p className="text-xs text-stone">{rm(c.feeNonMember)} {labels.nonMember.toLowerCase()}</p>
      </div>
      <div className="mt-4"><SlotMeter used={used} limit={c.slotLimit} leftLabel={labels.slotsLeft} fullLabel={labels.full} /></div>
      <div className="mt-5 flex-1" />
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
