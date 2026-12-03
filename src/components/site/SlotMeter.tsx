import { cn } from "@/lib/format";

export function SlotMeter({ used, limit, leftLabel = "slots left", fullLabel = "Fully booked", dark }: { used: number; limit: number; leftLabel?: string; fullLabel?: string; dark?: boolean }) {
  const left = Math.max(0, limit - used);
  const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const low = left > 0 && left <= Math.max(2, limit * 0.15);
  const tone = left === 0 ? "bg-stone" : low ? "bg-chilli" : "bg-pandan";
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between text-[11px]">
        <span className={cn("font-semibold uppercase tracking-[0.14em]", left === 0 ? "text-stone" : low ? "text-chilli" : "text-pandan")}>
          {left === 0 ? fullLabel : `${left} ${leftLabel}`}
        </span>
        <span className={cn("font-mono tabular-nums", dark ? "text-ivory/50" : "text-stone")}>{Math.min(used, limit)}/{limit}</span>
      </div>
      <div className={cn("h-[3px] overflow-hidden", dark ? "bg-white/10" : "bg-line")} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Slots filled">
        <div className={cn("h-full transition-all", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
