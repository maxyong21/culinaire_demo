import { cn } from "@/lib/format";

/** Placeholder partner mark (fictional demo sponsors) — monogram + wordmark, monochrome until hover. */
export function SponsorLogo({ name, color, initials, size = "md" }: { name: string; color: string; initials: string; size?: "sm" | "md" | "lg" }) {
  const box = size === "lg" ? "h-24" : size === "sm" ? "h-14" : "h-20";
  return (
    <div role="img" aria-label={`${name} logo`} className={cn("flex items-center justify-center gap-3 px-4 opacity-75 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0", box)}>
      <span
        className={cn("flex shrink-0 items-center justify-center rounded-full font-display text-white", size === "lg" ? "h-12 w-12 text-lg" : "h-9 w-9 text-[13px]")}
        style={{ background: color }}
        aria-hidden
      >
        {initials}
      </span>
      <span className={cn("font-display leading-tight tracking-[0.01em] text-ink", size === "lg" ? "text-xl" : "text-[13.5px]")} aria-hidden>
        {name}
      </span>
    </div>
  );
}
