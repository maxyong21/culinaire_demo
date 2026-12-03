import Image from "next/image";
import { cn } from "@/lib/format";

/**
 * Consistent image treatment across the site.
 * - "cine": warm, slightly desaturated with a charcoal gradient (dark / cinematic sections)
 * - "plain": light-touch grade (editorial sections)
 */
export function MediaFrame({ src, alt, aspect = "aspect-[4/5]", treatment = "plain", caption, priority, sizes = "(min-width:1024px) 50vw, 100vw", position = "center", className, overlay, children, zoom }: {
  src: string; alt: string; aspect?: string; treatment?: "cine" | "plain"; caption?: string; priority?: boolean; sizes?: string;
  position?: string; className?: string; overlay?: "bottom" | "full" | "none"; children?: React.ReactNode; zoom?: boolean;
}) {
  const ov = overlay ?? (treatment === "cine" ? "bottom" : "none");
  return (
    <figure className={cn("relative", className)}>
      <div className={cn("group/media relative overflow-hidden bg-charcoal", aspect)}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          style={{ objectPosition: position }}
          className={cn("object-cover", treatment === "cine" ? "img-cine" : "img-warm", zoom && "transition duration-[1.2s] ease-out group-hover/media:scale-[1.04]")}
        />
        {ov === "bottom" && <div className="absolute inset-0 bg-gradient-to-t from-charcoal-deep/85 via-charcoal-deep/20 to-transparent" />}
        {ov === "full" && <div className="absolute inset-0 bg-charcoal-deep/45" />}
        {children}
      </div>
      {caption && (
        <figcaption className="mt-3 flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-stone">
          <span className="h-px w-6 bg-gold/60" aria-hidden /> {caption}
        </figcaption>
      )}
    </figure>
  );
}
