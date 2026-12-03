import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Trophy, Users, ChefHat, Award } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState } from "@/server/edition";
import { fmtDate, fmtRange, ordinal } from "@/lib/format";
import { Countdown } from "@/components/site/Countdown";
import { SectionHead } from "@/components/site/PageHero";
import { SponsorLogo } from "@/components/site/SponsorLogo";

export default async function HomePage() {
  const [{ t, L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return <div className="container-x py-24">No edition configured.</div>;
  const [categories, news, judges, sponsors, archived, classCount] = await Promise.all([
    db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { classes: true } } } }),
    db.newsPost.findMany({ where: { publishedAt: { not: null } }, orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }], take: 3 }),
    db.editionJudge.findMany({ where: { editionId: e.id }, include: { judge: true }, orderBy: { sortOrder: "asc" }, take: 4 }),
    db.editionSponsor.findMany({ where: { editionId: e.id, tier: { in: ["TITLE", "PLATINUM", "GOLD"] } }, include: { sponsor: true }, orderBy: { sortOrder: "asc" } }),
    db.edition.findMany({ where: { status: "ARCHIVED" }, orderBy: { year: "desc" } }),
    db.competitionClass.count({ where: { editionId: e.id } }),
  ]);
  const st = regState(e);
  const title = sponsors.find((s) => s.tier === "TITLE");

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image src={e.heroImage} alt="A chef carefully finishing a plated dish in a competition kitchen" fill priority sizes="100vw" className="-z-10 object-cover opacity-55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/20" />
        <div className="container-x flex min-h-[78vh] flex-col justify-end pb-14 pt-28 sm:pb-20">
          <p className="eyebrow fade-up text-gold-light!">{ordinal(e.ordinal)} Edition · {t("since")}</p>
          <h1 className="h-display fade-up mt-4 max-w-4xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
            Culinaire <em className="text-gold-light">Malaysia</em> {e.year}
          </h1>
          <p className="fade-up mt-5 max-w-2xl text-lg text-white/80">{e.theme}</p>
          <div className="fade-up mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
            <span className="flex items-center gap-2"><CalendarDays size={16} className="text-gold-light" aria-hidden /> {fmtRange(e.startDate, e.endDate)}</span>
            <span className="flex items-center gap-2"><MapPin size={16} className="text-gold-light" aria-hidden /> {e.venueName}</span>
          </div>
          <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 text-xs uppercase tracking-[0.2em] text-white/60">{t("countdown_to")} CM{e.year}</p>
              <Countdown target={e.startDate.toISOString()} labels={[t("days"), t("hours"), t("minutes"), t("seconds")]} />
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/competition" className={st === "CLOSED" ? "btn-ghost-light" : "btn-primary"}>{t("register_compete")} <ArrowRight size={16} /></Link>
              <Link href="/tickets" className="btn-ghost-light">{t("buy_ticket")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="border-b border-sand bg-white">
        <div className="container-x grid grid-cols-2 divide-sand md:grid-cols-4 md:divide-x">
          {[
            [Trophy, "Est. 1993", "Three decades of excellence"],
            [Award, `${ordinal(e.ordinal)} edition`, "Biennial since 1993"],
            [ChefHat, `${classCount} classes`, `${categories.length} disciplines`],
            [Users, "1,000+", "Competitors expected"],
          ].map(([Icon, big, small], i) => {
            const I = Icon as typeof Trophy;
            return (
              <div key={i} className="flex items-center gap-4 px-2 py-7 md:px-8">
                <I className="shrink-0 text-gold" size={28} strokeWidth={1.4} aria-hidden />
                <div>
                  <p className="font-display text-xl sm:text-2xl">{big as string}</p>
                  <p className="text-xs text-stone">{small as string}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x py-20 sm:py-28">
        <SectionHead eyebrow={t("nav_competition")} title={t("categories")} sub={t("categories_sub")} action={<Link href="/competition" className="btn-outline">{t("view_all")} <ArrowRight size={16} /></Link>} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/competition/${c.slug}`} className="group relative aspect-[4/3] overflow-hidden bg-ink" style={{ animationDelay: `${i * 60}ms` }}>
              <Image src={c.image} alt={`${L(c, "name")} competition`} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover opacity-75 transition duration-700 group-hover:scale-105 group-hover:opacity-60" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-xs font-semibold tracking-[0.2em] text-gold-light">{c.code} · {c._count.classes} CLASSES</p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl">{L(c, "name")}</h3>
                <p className="mt-2 line-clamp-2 max-w-sm text-sm text-white/75">{L(c, "description")}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold-light transition group-hover:gap-3">{t("view_classes")} <ArrowRight size={14} /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ABOUT STRIP */}
      <section className="bg-cream">
        <div className="container-x grid items-center gap-12 py-20 lg:grid-cols-2">
          <div className="relative aspect-[5/4]">
            <Image src="/seed/p05.jpg" alt="Competitor finely chopping herbs on a board" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute -bottom-6 -right-2 hidden bg-ink p-6 text-white sm:block">
              <p className="font-display text-4xl text-gold-light">30+</p>
              <p className="text-xs uppercase tracking-widest text-white/70">years of culinary excellence</p>
            </div>
          </div>
          <div>
            <p className="eyebrow">{t("nav_about")}</p>
            <h2 className="h-display mt-3 text-3xl sm:text-5xl">Where Malaysia&apos;s hotel kitchens compete for glory</h2>
            <div className="gold-rule mt-5" />
            <p className="mt-6 leading-relaxed text-ink-soft">{L(e, "summary")}</p>
            <p className="mt-4 leading-relaxed text-ink-soft">Judged by an international panel to WACS standards, Culinaire Malaysia is the proving ground for the next generation of chefs, pâtissiers, bartenders and baristas — and the stage where hotels earn bragging rights for two years.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn-dark">Our story</Link>
              <Link href="/schedule" className="btn-outline">{t("programme")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* JUDGES */}
      <section className="container-x py-20 sm:py-28">
        <SectionHead eyebrow={t("nav_judges")} title={t("our_judges")} action={<Link href="/judges" className="btn-outline">{t("view_all")} <ArrowRight size={16} /></Link>} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {judges.map(({ judge, role }) => (
            <article key={judge.id} className="card p-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-ink font-display text-xl text-gold-light" aria-hidden>
                {judge.name.replace(/^Chef\s/, "").split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </div>
              <h3 className="mt-5 font-display text-xl">{judge.name}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gold-deep">{role === "Chief Judge" ? "Chief Judge" : judge.country}</p>
              <p className="mt-3 line-clamp-3 text-sm text-stone">{judge.bioEn}</p>
            </article>
          ))}
        </div>
      </section>

      {/* NEWS */}
      <section className="border-t border-sand bg-white">
        <div className="container-x py-20 sm:py-28">
          <SectionHead eyebrow={t("nav_news")} title={t("latest_news")} action={<Link href="/news" className="btn-outline">{t("view_all")} <ArrowRight size={16} /></Link>} />
          <div className="grid gap-8 md:grid-cols-3">
            {news.map((n) => (
              <Link key={n.id} href={`/news/${n.slug}`} className="group">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={n.cover} alt={n.coverAlt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <p className="mt-4 text-xs uppercase tracking-wider text-stone">{fmtDate(n.publishedAt!)}</p>
                <h3 className="mt-2 font-display text-xl leading-snug group-hover:text-gold-deep">{L(n, "title")}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-stone">{L(n, "excerpt")}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SPONSORS — curated, top tiers only */}
      <section className="container-x py-20">
        <SectionHead align="center" eyebrow={t("nav_sponsors")} title={t("partners")} />
        {title && (
          <div className="mb-8 text-center">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-stone">Title Sponsor</p>
            <div className="inline-block"><SponsorLogo {...title.sponsor} size="lg" /></div>
          </div>
        )}
        <div className="mx-auto grid max-w-5xl grid-cols-2 items-center gap-2 border-y border-sand py-6 md:grid-cols-3">
          {sponsors.filter((s) => s.tier !== "TITLE").map((s) => <SponsorLogo key={s.sponsorId} {...s.sponsor} />)}
        </div>
        <p className="mt-8 text-center"><Link href="/sponsors" className="text-sm font-semibold text-gold-deep underline-offset-4 hover:underline">{t("all_partners")} →</Link></p>
      </section>

      {/* PAST EDITIONS */}
      <section className="bg-ink text-white">
        <div className="container-x py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-gold-light!">{t("nav_archive")}</p>
              <h2 className="h-display mt-2 text-3xl sm:text-5xl">{t("past_editions")}</h2>
            </div>
            <Link href="/hall-of-fame" className="btn-gold">{t("nav_hof")} <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {archived.map((a) => (
              <Link key={a.id} href={`/editions/${a.year}`} className="group relative aspect-[16/8] overflow-hidden">
                <Image src={a.heroImage} alt={`Culinaire Malaysia ${a.year}`} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover opacity-50 transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink to-transparent p-6">
                  <p className="font-display text-5xl text-gold-light">{a.year}</p>
                  <p className="mt-1 text-sm text-white/80">{ordinal(a.ordinal)} edition · {a.theme} · {a.venueName}</p>
                  <span className="mt-3 text-sm font-semibold">Results, winners & gallery →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
