import { cn } from "@/lib/format";

type Tone = "light" | "cream" | "dark" | "ink" | "charcoal" | "white";
const TONES: Record<Tone, string> = {
  light: "tone-light",
  cream: "tone-cream",
  white: "bg-white text-ink",
  dark: "tone-dark",
  ink: "tone-ink",
  charcoal: "tone-charcoal",
};

/** Page section with a deliberate tone. Dark tones = cinematic, light tones = editorial. */
export function Section({ tone = "light", id, className, inner, children, size = "md", bordered }: {
  tone?: Tone; id?: string; className?: string; inner?: string; children: React.ReactNode; size?: "sm" | "md" | "none"; bordered?: boolean;
}) {
  return (
    <section id={id} className={cn(TONES[tone], size === "md" ? "section-y" : size === "sm" ? "section-y-sm" : "", bordered && "border-t border-line", "scroll-mt-24", className)}>
      <div className={cn("container-x", inner)}>{children}</div>
    </section>
  );
}

export const isDarkTone = (t: Tone) => t === "dark" || t === "ink" || t === "charcoal";
