import { cn } from "@/lib/format";

/** Wordmark placeholder for the pitch (replace with the official logo files). */
export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="19" fill="none" stroke="#b8893a" strokeWidth="1.2" />
        <path d="M13 24c0-5 3-9 7-9s7 4 7 9" fill="none" stroke="#b8893a" strokeWidth="1.6" />
        <path d="M11 25h18" stroke="#b8893a" strokeWidth="1.6" />
        <circle cx="20" cy="13" r="1.4" fill="#b8893a" />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-display text-lg tracking-[0.16em] sm:text-xl", light ? "text-white" : "text-ink")}>CULINAIRE</span>
        <span className="block text-[9px] font-semibold tracking-[0.42em] text-gold">MALAYSIA</span>
      </span>
    </span>
  );
}
