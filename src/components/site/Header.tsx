import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { cartCount } from "@/server/registration";
import { HeaderNav } from "./HeaderClient";
import { Logo } from "./Logo";

export async function Header() {
  const [session, { t, locale }] = await Promise.all([getSession(), getT()]);
  const count = session ? await cartCount(session.uid) : 0;
  const nav = [
    { href: "/about", label: t("nav_about") },
    { href: "/competition", label: t("nav_competition") },
    { href: "/schedule", label: t("nav_schedule") },
    { href: "/judges", label: t("nav_judges") },
    { href: "/news", label: t("nav_news") },
    { href: "/hall-of-fame", label: t("nav_hof") },
    { href: "/editions", label: t("nav_archive") },
    { href: "/tickets", label: t("nav_tickets") },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-6 sm:h-20">
        <Link href="/" aria-label="Culinaire Malaysia — home"><Logo /></Link>
        <HeaderNav
          nav={nav}
          locale={locale}
          cartCount={count}
          user={session ? { name: session.name, role: session.role } : null}
          labels={{ register: t("register_compete"), login: t("login"), account: t("my_account"), admin: t("admin"), cart: t("cart") }}
        />
      </div>
    </header>
  );
}
