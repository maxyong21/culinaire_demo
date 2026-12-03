import { cn } from "@/lib/format";

/** Wordmark placeholder for the pitch (replace with the official logo files). */
export function Logo({ light, className, compact }: { light?: boolean; className?: string; compact?: boolean }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <svg width="36" height="36" viewBox="0 0 40 40" aria-hidden className="shrink-0">
        <circle cx="20" cy="20" r="19.2" fill="none" stroke="#b8893a" strokeWidth="0.9" />
        <circle cx="20" cy="20" r="15.6" fill="none" stroke="#b8893a" strokeWidth="0.5" opacity="0.6" />
        <path d="M12.5 24.5c0-5.2 3.4-9.2 7.5-9.2s7.5 4 7.5 9.2" fill="none" stroke="#b8893a" strokeWidth="1.3" />
        <path d="M10.5 25.6h19" stroke="#b8893a" strokeWidth="1.3" />
        <circle cx="20" cy="13.2" r="1.3" fill="#b8893a" />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-display text-[19px] tracking-[0.2em]", light ? "text-ivory" : "text-ink")} style={{ fontVariationSettings: '"opsz" 72' }}>CULINAIRE</span>
        {!compact && <span className={cn("mt-1 block text-[8.5px] font-semibold tracking-[0.5em]", light ? "text-gold-light" : "text-gold-deep")}>MALAYSIA · EST. 1993</span>}
      </span>
    </span>
  );
}
