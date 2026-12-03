import { cn } from "@/lib/format";

export function SlotMeter({ used, limit, leftLabel = "slots left", fullLabel = "Fully booked" }: { used: number; limit: number; leftLabel?: string; fullLabel?: string }) {
  const left = Math.max(0, limit - used);
  const pct = Math.min(100, Math.round((used / Math.max(1, limit)) * 100));
  const tone = left === 0 ? "bg-stone" : left <= Math.max(2, limit * 0.15) ? "bg-chilli" : "bg-pandan";
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className={cn("font-semibold", left === 0 ? "text-stone" : left <= Math.max(2, limit * 0.15) ? "text-chilli" : "text-pandan")}>
          {left === 0 ? fullLabel : `${left} ${leftLabel}`}
        </span>
        <span className="tabular-nums text-stone">{Math.min(used, limit)}/{limit}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-cream" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Slots filled">
        <div className={cn("h-full rounded-full", tone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
