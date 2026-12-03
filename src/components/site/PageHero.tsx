import Image from "next/image";
import { cn } from "@/lib/format";
import { Heading } from "@/components/ui/Heading";

type Variant = "cinematic" | "editorial" | "minimal";

/**
 * Page header in three variants:
 * - cinematic: dark, full-bleed treated photograph (flagship pages)
 * - editorial: light, large serif title with an inset photograph (content pages)
 * - minimal:   light, title only (utility pages)
 */
export function PageHero({ eyebrow, title, subtitle, image = "/seed/p02.jpg", imageAlt = "", variant = "cinematic", children, meta }: {
  eyebrow?: string; title: React.ReactNode; subtitle?: string; image?: string; imageAlt?: string; variant?: Variant; children?: React.ReactNode; meta?: React.ReactNode;
}) {
  if (variant === "minimal") {
    return (
      <header className="border-b border-line bg-ivory">
        <div className="container-x pb-10 pt-14 sm:pt-16">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1 className="title-1 mt-4">{title}</h1>
          {subtitle && <p className="lead mt-4 max-w-2xl text-stone">{subtitle}</p>}
          {children}
        </div>
      </header>
    );
  }

  if (variant === "editorial") {
    return (
      <header className="border-b border-line bg-ivory">
        <div className="container-x grid items-end gap-10 pb-14 pt-14 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:pb-20">
          <div className="fade-up">
            {eyebrow && <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-gold/60" aria-hidden />{eyebrow}</p>}
            <h1 className="display mt-6">{title}</h1>
            {subtitle && <p className="lead mt-6 max-w-xl text-stone">{subtitle}</p>}
            {meta && <div className="mt-8">{meta}</div>}
            {children}
          </div>
          <div className="relative aspect-[5/4] overflow-hidden bg-charcoal lg:aspect-[4/3.4]">
            <Image src={image} alt={imageAlt} fill priority sizes="(min-width:1024px) 45vw, 100vw" className="img-warm object-cover" />
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="relative isolate overflow-hidden bg-charcoal-deep text-ivory">
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="kenburns img-cine -z-10 object-cover opacity-55" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal-deep via-charcoal-deep/75 to-charcoal-deep/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-charcoal-deep/80 to-transparent" />
      <div className={cn("container-x relative flex min-h-[46vh] flex-col justify-end pb-14 pt-24 sm:min-h-[52vh] sm:pb-20")}>
        <div className="fade-up max-w-3xl">
          {eyebrow && <p className="eyebrow-light flex items-center gap-3"><span className="h-px w-8 bg-gold-light/50" aria-hidden />{eyebrow}</p>}
          <h1 className="display mt-6">{title}</h1>
          {subtitle && <p className="lead mt-6 max-w-2xl text-ivory/75">{subtitle}</p>}
          {meta && <div className="mt-8">{meta}</div>}
          {children}
        </div>
      </div>
    </header>
  );
}

/** Back-compat wrapper used by older pages. */
export function SectionHead({ eyebrow, title, sub, align = "left", action, dark }: { eyebrow?: string; title: string; sub?: string; align?: "left" | "center"; action?: React.ReactNode; dark?: boolean }) {
  return <Heading eyebrow={eyebrow} title={title} lead={sub} align={align} action={action} dark={dark} />;
}
