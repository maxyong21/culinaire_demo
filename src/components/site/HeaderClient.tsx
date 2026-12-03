"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Menu, X, ShoppingBag, User, Globe } from "lucide-react";
import { setLocaleAction } from "@/app/actions/auth";
import { cn } from "@/lib/format";

type NavItem = { href: string; label: string };

export function LocaleSwitch({ locale, dark }: { locale: "en" | "ms"; dark?: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(() => setLocaleAction(locale === "en" ? "ms" : "en"))}
      className={cn("inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider", dark ? "text-white/80 hover:text-white" : "text-stone hover:text-ink", pending && "opacity-50")}
      aria-label={locale === "en" ? "Tukar ke Bahasa Malaysia" : "Switch to English"}
    >
      <Globe size={14} aria-hidden /> <span className={locale === "en" ? "text-gold" : ""}>EN</span>/<span className={locale === "ms" ? "text-gold" : ""}>BM</span>
    </button>
  );
}

export function HeaderNav({ nav, locale, cartCount, user, labels }: {
  nav: NavItem[];
  locale: "en" | "ms";
  cartCount: number;
  user: { name: string; role: string } | null;
  labels: { register: string; login: string; account: string; admin: string; cart: string };
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-4 xl:flex 2xl:gap-6">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className={cn("relative whitespace-nowrap py-2 text-[13px] font-medium tracking-wide transition hover:text-gold-deep", isActive(n.href) ? "text-gold-deep" : "text-ink-soft")}>
            {n.label}
            {isActive(n.href) && <span className="absolute -bottom-0.5 left-0 h-px w-full bg-gold" />}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden sm:block"><LocaleSwitch locale={locale} /></div>
        <Link href="/cart" className="relative p-1.5 text-ink hover:text-gold-deep" aria-label={`${labels.cart} (${cartCount})`}>
          <ShoppingBag size={20} />
          {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-chilli px-1 text-[10px] font-bold text-white">{cartCount}</span>}
        </Link>
        {user ? (
          <Link href={user.role === "ADMIN" ? "/admin" : "/account"} aria-label={user.role === "ADMIN" ? labels.admin : labels.account} className="hidden items-center gap-1.5 whitespace-nowrap text-sm font-medium text-ink hover:text-gold-deep sm:inline-flex">
            <User size={18} /> <span className="xl:hidden 2xl:inline">{user.role === "ADMIN" ? labels.admin : labels.account}</span>
          </Link>
        ) : (
          <Link href="/login" className="hidden whitespace-nowrap text-sm font-medium text-ink hover:text-gold-deep sm:inline">{labels.login}</Link>
        )}
        <Link href="/competition" className="btn-primary hidden whitespace-nowrap px-4! py-2.5! md:inline-flex xl:hidden 2xl:inline-flex">{labels.register}</Link>
        <button className="p-1.5 xl:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}><Menu size={22} /></button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-ink/60 xl:hidden" onClick={() => setOpen(false)}>
          <div className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col bg-ivory p-6 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Menu">
            <div className="mb-6 flex items-center justify-between">
              <LocaleSwitch locale={locale} />
              <button onClick={() => setOpen(false)} aria-label="Close menu"><X size={22} /></button>
            </div>
            <nav className="flex flex-col" aria-label="Mobile">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={cn("border-b border-sand py-3 font-display text-lg", isActive(n.href) && "text-gold-deep")}>{n.label}</Link>
              ))}
              <Link href={user ? (user.role === "ADMIN" ? "/admin" : "/account") : "/login"} onClick={() => setOpen(false)} className="border-b border-sand py-3 font-display text-lg">
                {user ? (user.role === "ADMIN" ? labels.admin : labels.account) : labels.login}
              </Link>
            </nav>
            <Link href="/competition" onClick={() => setOpen(false)} className="btn-primary mt-6">{labels.register}</Link>
          </div>
        </div>
      )}
    </>
  );
}
