import { cn } from "@/lib/format";

/** Editorial section heading: index/eyebrow · serif title · hairline · optional lead and action. */
export function Heading({ eyebrow, index, title, lead, action, align = "left", dark, size = "lg", className, as: As = "h2" }: {
  eyebrow?: string; index?: string; title: React.ReactNode; lead?: React.ReactNode; action?: React.ReactNode;
  align?: "left" | "center"; dark?: boolean; size?: "xl" | "lg" | "md"; className?: string; as?: "h1" | "h2" | "h3";
}) {
  const center = align === "center";
  return (
    <div className={cn("mb-12 md:mb-16", center ? "mx-auto max-w-3xl text-center" : "flex flex-wrap items-end justify-between gap-x-10 gap-y-6", className)}>
      <div className={center ? "" : "max-w-3xl"}>
        {(eyebrow || index) && (
          <p className={cn("flex items-center gap-3", center && "justify-center", dark ? "eyebrow-light" : "eyebrow")}>
            {index && <span className="font-mono tracking-normal opacity-70">{index}</span>}
            {index && eyebrow && <span className={cn("h-px w-8", dark ? "bg-gold-light/50" : "bg-gold/60")} aria-hidden />}
            {eyebrow}
          </p>
        )}
        <As className={cn("mt-5", size === "xl" ? "display" : size === "lg" ? "title-1" : "title-2", dark ? "text-ivory" : "text-ink")}>{title}</As>
        {lead && <div className={cn("lead mt-6", center && "mx-auto", "max-w-2xl", dark ? "text-ivory/70" : "text-stone")}>{lead}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
