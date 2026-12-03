import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition, regState } from "@/server/edition";
import { fmtDate, fmtRange, ordinal, cn } from "@/lib/format";
import { IMG, categoryImage, portraitFor } from "@/lib/imagery";
import { Countdown } from "@/components/site/Countdown";
import { SponsorLogo } from "@/components/site/SponsorLogo";
import { Section } from "@/components/ui/Section";
import { Heading } from "@/components/ui/Heading";
import { MediaFrame } from "@/components/ui/MediaFrame";

export default async function HomePage() {
  const [{ t, L, locale }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return <div className="container-x py-24">No edition configured.</div>;
  const [categories, news, judges, sponsors, archived, classCount, gala, medals] = await Promise.all([
    db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { classes: true } } } }),
    db.newsPost.findMany({ where: { publishedAt: { not: null } }, orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }], take: 3, include: { edition: true } }),
    db.editionJudge.findMany({ where: { editionId: e.id }, include: { judge: true }, orderBy: { sortOrder: "asc" } }),
    db.editionSponsor.findMany({ where: { editionId: e.id, tier: { in: ["TITLE", "PLATINUM", "GOLD"] } }, include: { sponsor: true }, orderBy: { sortOrder: "asc" } }),
    db.edition.findMany({ where: { status: "ARCHIVED" }, orderBy: { year: "desc" } }),
    db.competitionClass.count({ where: { editionId: e.id } }),
    db.scheduleItem.findFirst({ where: { editionId: e.id, type: "CEREMONY" }, orderBy: [{ day: "desc" }, { startTime: "desc" }] }),
    db.result.groupBy({ by: ["organizationName", "award"], where: { published: true, award: { in: ["GOLD", "SILVER", "BRONZE"] } }, _count: true }),
  ]);
  const st = regState(e);
  const regOpen = st === "OPEN" || st === "CLOSING";
  const countries = new Set(judges.map((j) => j.judge.country)).size;
  const title = sponsors.find((s) => s.tier === "TITLE");

  // All-time medal leaders (derived from published results)
  const table: Record<string, { G: number; S: number; B: number }> = {};
  for (const r of medals) {
    table[r.organizationName] ??= { G: 0, S: 0, B: 0 };
    table[r.organizationName][r.award[0] as "G" | "S" | "B"] += r._count;
  }
  const leaders = Object.entries(table).sort((a, b) => b[1].G - a[1].G || b[1].S - a[1].S).slice(0, 5);
  const last = archived[0];
  const lastGolds = last
    ? await db.result.groupBy({ by: ["organizationName"], where: { editionId: last.id, published: true, award: "GOLD" }, _count: true, orderBy: { _count: { organizationName: "desc" } }, take: 1 })
    : [];
  const champion = lastGolds[0];

  const stats = [
    [ordinal(e.ordinal), t("edition_label")],
    ["1993", locale === "ms" ? "Sejak" : "Established"],
    [String(categories.length), t("disciplines")],
    [String(classCount), t("classes")],
    ...(countries > 1 ? [[String(countries), t("jury_countries")]] : []),
  ];
  const dates = [
    { k: "Registration opens", v: fmtDate(e.regOpensAt, { day: "numeric", month: "long", year: "numeric" }), done: new Date() > e.regOpensAt },
    { k: "Registration closes", v: fmtDate(e.regClosesAt, { day: "numeric", month: "long", year: "numeric" }), done: new Date() > e.regClosesAt },
    { k: "Competition days", v: fmtRange(e.startDate, e.endDate), done: new Date() > e.startDate },
    { k: gala ? L(gala, "title") : "Awards ceremony", v: gala ? `${fmtDate(gala.day, { day: "numeric", month: "long" })} · ${gala.startTime}` : fmtDate(e.endDate), done: new Date() > e.endDate },
  ];

  return (
    <>
      {/* ───────── HERO · cinematic ───────── */}
      <section className="relative isolate -mt-[76px] overflow-hidden bg-charcoal-deep text-ivory">
        <Image src={IMG.hero} alt="A chef working a flaming wok during live competition" fill priority sizes="100vw" className="kenburns img-cine -z-10 object-cover object-[60%_50%] opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-charcoal-deep/95 via-charcoal-deep/55 to-charcoal-deep/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-charcoal-deep via-charcoal-deep/50 to-transparent" />
        <div className="container-x flex min-h-[100svh] flex-col justify-end pb-12 pt-36 sm:pb-16">
          <p className="eyebrow-light fade-up flex items-center gap-3"><span className="h-px w-10 bg-gold-light/60" aria-hidden />{ordinal(e.ordinal)} {t("edition_label")} · {t("since")}</p>
          <h1 className="display-xl fade-up mt-7 max-w-5xl">
            Culinaire Malaysia <em className="font-normal italic text-gold-light">{e.year}</em>
          </h1>
          {e.theme && <p className="lead fade-up mt-7 max-w-xl text-ivory/75">“{e.theme}”</p>}

          <div className="mt-14 grid gap-10 border-t border-white/15 pt-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="grid gap-8 sm:grid-cols-[auto_1fr] sm:gap-14">
              <dl className="space-y-4 text-sm">
                <div><dt className="caption text-ivory/50!">Dates</dt><dd className="mt-1 text-ivory">{fmtRange(e.startDate, e.endDate)}</dd></div>
                <div><dt className="caption text-ivory/50!">Venue</dt><dd className="mt-1 text-ivory">{e.venueName}</dd></div>
              </dl>
              <div>
                <p className="caption mb-4 text-ivory/50!">{t("countdown_to")} CM{e.year}</p>
                <Countdown target={e.startDate.toISOString()} labels={[t("days"), t("hours"), t("minutes"), t("seconds")]} />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/competition" className={cn("btn-lg", regOpen ? "btn-primary" : "btn-ghost-light")}>{t("register_compete")} <ArrowRight size={15} /></Link>
              <Link href="/tickets" className="btn-ghost-light btn-lg">{t("buy_ticket")}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── CREDENTIALS · data-derived ───────── */}
      <section className="tone-charcoal border-t border-white/5">
        <div className="container-x grid grid-cols-2 divide-white/10 sm:grid-cols-3 md:divide-x lg:grid-cols-5">
          {stats.map(([v, k]) => (
            <div key={k} className="px-1 py-8 md:px-8 md:first:pl-0">
              <p className="numeral text-4xl text-ivory sm:text-[2.75rem]">{v}</p>
              <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold-light/85">{k}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────── INTRO · editorial ───────── */}
      <Section tone="light">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-24">
          <div>
            <p className="eyebrow flex items-center gap-3"><span className="font-mono tracking-normal opacity-70">01</span><span className="h-px w-8 bg-gold/60" />{t("nav_about")}</p>
            <h2 className="title-1 mt-6">A national stage for the craft of <em className="italic text-gold-deep">hospitality</em></h2>
            <p className="lead mt-7 text-ink-soft">{L(e, "summary")}</p>
            <p className="mt-5 leading-relaxed text-stone">Held every two years since 1993 by the hotel industry, Culinaire Malaysia brings hotel kitchens, pastry studios, bars and coffee counters into one arena — judged class by class, entry by entry.</p>
            <div className="mt-10 flex flex-wrap gap-6">
              <Link href="/about" className="btn-link link-u">Our story <ArrowRight size={13} /></Link>
              <Link href="/schedule" className="btn-link link-u">{t("programme")} <ArrowRight size={13} /></Link>
            </div>
          </div>
          <div className="relative">
            <MediaFrame src={IMG.intro} alt="A chef's hands finishing plates at the pass" aspect="aspect-[4/5]" sizes="(min-width:1024px) 45vw, 100vw" className="ml-auto w-[86%]" />
            <MediaFrame src={IMG.introSmall} alt="Rows of hand-finished chocolate bonbons" aspect="aspect-square" sizes="25vw" className="absolute -bottom-10 left-0 w-[42%] border-[10px] border-ivory" />
          </div>
        </div>
      </Section>

      {/* ───────── DISCIPLINES ───────── */}
      <Section tone="cream">
        <Heading index="02" eyebrow={t("nav_competition")} title={t("categories")} lead={t("categories_sub")} action={<Link href="/competition" className="btn-outline">{t("view_all")} <ArrowRight size={14} /></Link>} />
        <div className="grid auto-rows-[260px] gap-4 sm:grid-cols-2 lg:auto-rows-[290px] lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/competition/${c.slug}`} className={cn("group relative overflow-hidden bg-charcoal-deep", i === 0 && "sm:col-span-2 lg:row-span-2", i === 5 && "sm:col-span-2 lg:col-span-4")}>
              <Image src={categoryImage(c.code, c.image)} alt={`${L(c, "name")} competition`} fill sizes="(min-width:1024px) 50vw, 100vw" className="img-cine object-cover opacity-80 transition duration-[1.4s] ease-out group-hover:scale-[1.05] group-hover:opacity-65" />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-deep/90 via-charcoal-deep/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-ivory sm:p-7">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-gold-light">{c.code} · {c._count.classes} {t("classes").toLowerCase()}</p>
                <h3 className={cn("mt-2 font-display font-light", i === 0 ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl")}>{L(c, "name")}</h3>
                {i === 0 && <p className="mt-3 max-w-sm text-sm text-ivory/70">{L(c, "description")}</p>}
                <span className="mt-4 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ivory/80 transition-all group-hover:gap-3 group-hover:text-gold-light">{t("view_classes")} <ArrowRight size={12} /></span>
              </div>
            </Link>
          ))}
        </div>
      </Section>

      {/* ───────── KEY DATES ───────── */}
      <Section tone="light">
        <Heading index="03" eyebrow={`CM${e.year}`} title={t("key_dates")} action={<Link href="/schedule" className="btn-link link-u">{t("programme")} <ArrowRight size={13} /></Link>} />
        <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {dates.map((d, i) => (
            <li key={d.k} className="relative bg-ivory p-7">
              <div className="flex items-center gap-3">
                <span className={cn("flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[11px]", d.done ? "border-pandan bg-pandan text-white" : "border-gold text-gold-deep")}>{i + 1}</span>
                <span className="caption">{d.k}</span>
              </div>
              <p className="title-3 mt-5">{d.v}</p>
              {i === 1 && regOpen && <p className="mt-3 text-xs font-semibold text-chilli">Registration is open now</p>}
            </li>
          ))}
        </ol>
      </Section>

      {/* ───────── JURY · cinematic ───────── */}
      <Section tone="dark">
        <Heading
          dark
          index="04"
          eyebrow={t("nav_judges")}
          title={<>{t("our_judges")}</>}
          lead={`${judges.length} judges${countries > 1 ? ` from ${countries} nations` : ""} assess every entry for CM${e.year}.`}
          action={<Link href="/judges" className="btn-ghost-light">{t("view_all")} <ArrowRight size={14} /></Link>}
        />
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {judges.slice(0, 4).map(({ judge, role }, i) => {
            const p = portraitFor(i);
            return (
              <article key={judge.id} className="group">
                <MediaFrame src={p.src} position={p.pos} alt="" treatment="cine" aspect="aspect-[4/5]" sizes="(min-width:1024px) 25vw, 50vw" zoom overlay="bottom">
                  <span className="absolute left-4 top-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-light">{role === "Chief Judge" ? "Chief Judge" : judge.country}</span>
                </MediaFrame>
                <h3 className="title-3 mt-5 text-ivory">{judge.name}</h3>
                <p className="mt-1 text-sm text-ivory/55">{judge.title}</p>
              </article>
            );
          })}
        </div>
      </Section>

      {/* ───────── HALL OF FAME teaser ───────── */}
      <Section tone="light">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div>
            <p className="eyebrow flex items-center gap-3"><span className="font-mono tracking-normal opacity-70">05</span><span className="h-px w-8 bg-gold/60" />{t("nav_hof")}</p>
            <h2 className="title-1 mt-6">Three decades of <em className="italic text-gold-deep">champions</em></h2>
            {champion && last && (
              <div className="mt-10 border-l-2 border-gold pl-6">
                <p className="caption">CM{last.year} · most gold medals</p>
                <p className="title-2 mt-2">{champion.organizationName}</p>
                <p className="mt-1 text-sm text-stone">{champion._count} gold medals · “{last.theme}”</p>
              </div>
            )}
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/hall-of-fame" className="btn-dark">Search the Hall of Fame <ArrowRight size={14} /></Link>
              {last && <Link href={`/editions/${last.year}`} className="btn-outline">CM{last.year} results</Link>}
            </div>
          </div>
          <div className="card p-7 sm:p-9">
            <div className="flex items-baseline justify-between border-b border-line pb-4">
              <p className="caption">All-time medal table</p>
              <p className="flex gap-4 font-mono text-[10px] uppercase text-stone"><span>G</span><span>S</span><span>B</span></p>
            </div>
            <ol>
              {leaders.map(([name, m], i) => (
                <li key={name} className="flex items-center gap-4 border-b border-line/70 py-4 last:border-0">
                  <span className={cn("numeral w-7 text-2xl", i === 0 ? "text-gold-deep" : "text-stone/60")}>{i + 1}</span>
                  <Link href={`/hall-of-fame?hotel=${encodeURIComponent(name)}`} className="flex-1 font-medium leading-snug hover:text-gold-deep">{name}</Link>
                  <span className="flex gap-4 font-mono text-sm tabular-nums"><span className="text-gold-deep">{m.G}</span><span className="text-stone">{m.S}</span><span className="text-[#8a5a33]">{m.B}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* ───────── NEWS · magazine ───────── */}
      <Section tone="white" bordered>
        <Heading index="06" eyebrow={t("nav_news")} title={t("latest_news")} action={<Link href="/news" className="btn-link link-u">{t("view_all")} <ArrowRight size={13} /></Link>} />
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          {news[0] && (
            <Link href={`/news/${news[0].slug}`} className="group">
              <MediaFrame src={news[0].cover} alt={news[0].coverAlt} aspect="aspect-[16/10]" sizes="(min-width:1024px) 55vw, 100vw" zoom />
              <p className="caption mt-6">{fmtDate(news[0].publishedAt!)}{news[0].edition && ` · CM${news[0].edition.year}`}</p>
              <h3 className="title-2 mt-3 transition group-hover:text-gold-deep">{L(news[0], "title")}</h3>
              <p className="mt-3 max-w-xl text-stone">{L(news[0], "excerpt")}</p>
            </Link>
          )}
          <div className="divide-y divide-line border-y border-line">
            {news.slice(1).map((n) => (
              <Link key={n.id} href={`/news/${n.slug}`} className="group grid grid-cols-[1fr_120px] gap-6 py-7">
                <div>
                  <p className="caption">{fmtDate(n.publishedAt!)}</p>
                  <h3 className="mt-2 font-display text-xl leading-snug transition group-hover:text-gold-deep">{L(n, "title")}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-stone">{L(n, "excerpt")}</p>
                </div>
                <MediaFrame src={n.cover} alt={n.coverAlt} aspect="aspect-square" sizes="120px" />
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* ───────── PARTNERS ───────── */}
      <Section tone="light" size="sm" bordered>
        <div className="grid items-center gap-10 lg:grid-cols-[260px_1fr]">
          <div>
            <p className="eyebrow">{t("partners")}</p>
            <p className="mt-3 text-sm text-stone">With thanks to the partners of CM{e.year}.</p>
            <Link href="/sponsors" className="btn-link link-u mt-5">{t("all_partners")} <ArrowUpRight size={13} /></Link>
          </div>
          <div>
            {title && (
              <div className="mb-6 flex items-center gap-6 border-b border-line pb-6">
                <span className="caption shrink-0">Title partner</span>
                <SponsorLogo {...title.sponsor} size="lg" />
              </div>
            )}
            <div className="grid grid-cols-2 items-center gap-2 md:grid-cols-3">
              {sponsors.filter((s) => s.tier !== "TITLE").map((s) => <SponsorLogo key={s.sponsorId} {...s.sponsor} />)}
            </div>
          </div>
        </div>
      </Section>

      {/* ───────── ARCHIVE · cinematic ───────── */}
      <Section tone="ink">
        <Heading dark index="07" eyebrow={t("nav_archive")} title={t("past_editions")} action={<Link href="/editions" className="btn-ghost-light">{t("view_all")} <ArrowRight size={14} /></Link>} />
        <div className="grid gap-5 md:grid-cols-2">
          {archived.map((a, i) => (
            <Link key={a.id} href={`/editions/${a.year}`} className="group relative block aspect-[16/9] overflow-hidden bg-charcoal-deep">
              <Image src={i === 0 ? IMG.heritage : IMG.editions} alt={`Culinaire Malaysia ${a.year}`} fill sizes="(min-width:768px) 50vw, 100vw" className="img-cine object-cover opacity-55 transition duration-[1.4s] ease-out group-hover:scale-[1.04]" />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-charcoal-deep via-charcoal-deep/30 to-transparent p-7">
                <p className="numeral text-6xl text-gold-light">{a.year}</p>
                <p className="mt-2 text-sm text-ivory/75">{ordinal(a.ordinal)} edition · “{a.theme}” · {a.venueName}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ivory transition-all group-hover:gap-3">Results, winners &amp; gallery <ArrowRight size={12} /></span>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
