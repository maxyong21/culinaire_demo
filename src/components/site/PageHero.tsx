import Image from "next/image";

export function PageHero({ eyebrow, title, subtitle, image = "/seed/p02.jpg", children }: { eyebrow?: string; title: string; subtitle?: string; image?: string; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <Image src={image} alt="" fill priority className="object-cover opacity-30" sizes="100vw" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
      <div className="container-x relative py-16 sm:py-24">
        {eyebrow && <p className="eyebrow text-gold-light!">{eyebrow}</p>}
        <h1 className="h-display mt-3 max-w-3xl text-4xl sm:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-white/75 sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, sub, align = "left", action }: { eyebrow?: string; title: string; sub?: string; align?: "left" | "center"; action?: React.ReactNode }) {
  return (
    <div className={align === "center" ? "mx-auto mb-12 max-w-2xl text-center" : "mb-10 flex flex-wrap items-end justify-between gap-4"}>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="h-display mt-2 text-3xl sm:text-5xl">{title}</h2>
        <div className={align === "center" ? "gold-rule mx-auto mt-5" : "gold-rule mt-5"} />
        {sub && <p className="mt-5 text-stone">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
