"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Menu, X, ShoppingBag, User, ChevronDown, ArrowUpRight } from "lucide-react";
import { setLocaleAction } from "@/app/actions/auth";
import { cn } from "@/lib/format";
import { Logo } from "./Logo";

type NavItem = { href: string; label: string };

export function LocaleSwitch({ locale, light }: { locale: "en" | "ms"; light?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => setLocaleAction(locale === "en" ? "ms" : "en"))}
      className={cn("inline-flex items-center gap-1 text-[11px] font-semibold tracking-[0.16em]", light ? "text-ivory/70 hover:text-ivory" : "text-stone hover:text-ink", pending && "opacity-50")}
      aria-label={locale === "en" ? "Tukar ke Bahasa Malaysia" : "Switch to English"}
    >
      <span className={locale === "en" ? (light ? "text-gold-light" : "text-gold-deep") : ""}>EN</span>
      <span className="opacity-40">/</span>
      <span className={locale === "ms" ? (light ? "text-gold-light" : "text-gold-deep") : ""}>BM</span>
    </button>
  );
}

export function HeaderNav({ nav, more, locale, cartCount, user, labels }: {
  nav: NavItem[];
  more: NavItem[];
  locale: "en" | "ms";
  cartCount: number;
  user: { name: string; role: string } | null;
  labels: { register: string; login: string; account: string; admin: string; cart: string; more: string };
}) {
  const path = usePathname();
  const isHome = path === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  const transparent = isHome && !scrolled && !open;
  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const moreActive = more.some((m) => isActive(m.href));
  const accountHref = user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login";
  const accountLabel = user ? (user.role === "ADMIN" ? labels.admin : labels.account) : labels.login;

  return (
    <>
    <div className={cn("transition-colors duration-500", transparent ? "bg-transparent text-ivory" : "border-b border-line bg-ivory/95 text-ink backdrop-blur-md")}>
      <div className="container-x flex h-[76px] items-center justify-between gap-6">
        <Link href="/" aria-label="Culinaire Malaysia — home" className="shrink-0"><Logo light={transparent} /></Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className={cn("relative py-2 text-[12.5px] font-medium tracking-[0.04em] transition-colors", transparent ? "text-ivory/85 hover:text-ivory" : "text-ink-soft hover:text-ink", isActive(n.href) && (transparent ? "text-ivory" : "text-ink"))}>
              {n.label}
              <span className={cn("absolute -bottom-0.5 left-0 h-px bg-gold transition-all duration-300", isActive(n.href) ? "w-full" : "w-0")} />
            </Link>
          ))}
          <div className="group relative">
            <button type="button" className={cn("flex items-center gap-1 py-2 text-[12.5px] font-medium tracking-[0.04em]", transparent ? "text-ivory/85" : "text-ink-soft", moreActive && (transparent ? "text-ivory" : "text-ink"))} aria-haspopup="true">
              {labels.more} <ChevronDown size={13} className="transition group-focus-within:rotate-180 group-hover:rotate-180" />
            </button>
            <div className="invisible absolute right-0 top-full z-50 pt-3 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="min-w-56 border border-line bg-white py-2 shadow-[0_18px_40px_-18px_rgba(17,16,14,0.35)]">
                {more.map((m) => (
                  <li key={m.href}>
                    <Link href={m.href} className={cn("block px-5 py-2.5 text-sm text-ink-soft transition hover:bg-ivory hover:text-ink", isActive(m.href) && "text-gold-deep")}>{m.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </nav>

        <div className="flex items-center gap-4 sm:gap-5">
          <Link href="/cart" className={cn("relative p-1 transition", transparent ? "text-ivory hover:text-gold-light" : "text-ink hover:text-gold-deep")} aria-label={`${labels.cart} (${cartCount})`}>
            <ShoppingBag size={19} strokeWidth={1.6} />
            {cartCount > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-chilli px-1 text-[10px] font-bold text-white">{cartCount}</span>}
          </Link>
          <Link href={accountHref} aria-label={accountLabel} className={cn("hidden items-center gap-2 text-[12.5px] font-medium sm:inline-flex", transparent ? "text-ivory/90 hover:text-ivory" : "text-ink hover:text-gold-deep")}>
            <User size={18} strokeWidth={1.6} /> <span className="hidden xl:inline">{accountLabel}</span>
          </Link>
          <Link href="/competition" className={cn("btn btn-sm hidden md:inline-flex", transparent ? "bg-ivory text-ink hover:bg-gold-light" : "bg-chilli text-white hover:bg-chilli-dark")}>{labels.register}</Link>
          <button className="p-1 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu size={22} strokeWidth={1.6} /></button>
        </div>
      </div>
    </div>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-charcoal-deep text-ivory lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="container-x flex h-[76px] items-center justify-between">
            <Logo light />
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-1"><X size={24} strokeWidth={1.6} /></button>
          </div>
          <nav className="container-x flex-1 overflow-y-auto pb-10 pt-6" aria-label="Mobile">
            <ul>
              {nav.map((n, i) => (
                <li key={n.href} className="border-b border-white/10">
                  <Link href={n.href} className={cn("flex items-baseline gap-4 py-4 font-display text-3xl font-light", isActive(n.href) && "text-gold-light")}>
                    <span className="font-mono text-[11px] text-ivory/40">0{i + 1}</span>{n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-ivory/70">
              {more.map((m) => <li key={m.href}><Link href={m.href} className="hover:text-ivory">{m.label}</Link></li>)}
              <li><Link href={accountHref} className="inline-flex items-center gap-1 hover:text-ivory">{accountLabel} <ArrowUpRight size={13} /></Link></li>
            </ul>
            <div className="mt-10 flex items-center justify-between">
              <Link href="/competition" className="btn-gold">{labels.register}</Link>
              <LocaleSwitch locale={locale} light />
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
