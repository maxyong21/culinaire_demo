import { cn } from "@/lib/format";

/** Placeholder logo (fictional demo sponsors) — monogram + wordmark, with proper accessible name. */
export function SponsorLogo({ name, color, initials, size = "md" }: { name: string; color: string; initials: string; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-28" : size === "sm" ? "h-16" : "h-20";
  return (
    <div role="img" aria-label={`${name} logo`} className={cn("flex items-center justify-center gap-3 px-4 grayscale transition hover:grayscale-0", box)}>
      <span
        className={cn("flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-white", size === "lg" ? "h-14 w-14 text-xl" : "h-10 w-10 text-sm")}
        style={{ background: color }}
        aria-hidden
      >
        {initials}
      </span>
      <span className={cn("font-display leading-tight text-ink", size === "lg" ? "text-xl" : "text-sm")} aria-hidden>
        {name}
      </span>
    </div>
  );
}
