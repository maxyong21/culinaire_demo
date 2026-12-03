import { getSession } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { cartCount } from "@/server/registration";
import { HeaderNav } from "./HeaderClient";

export async function Header() {
  const [session, { t, locale }] = await Promise.all([getSession(), getT()]);
  const count = session ? await cartCount(session.uid) : 0;
  const nav = [
    { href: "/competition", label: t("nav_competition") },
    { href: "/schedule", label: t("nav_schedule") },
    { href: "/judges", label: t("nav_judges") },
    { href: "/hall-of-fame", label: t("nav_hof") },
    { href: "/editions", label: t("nav_archive") },
    { href: "/news", label: t("nav_news") },
  ];
  const more = [
    { href: "/about", label: t("nav_about") },
    { href: "/committee", label: t("nav_committee") },
    { href: "/sponsors", label: t("nav_sponsors") },
    { href: "/rules", label: t("nav_rules") },
    { href: "/tickets", label: t("buy_ticket") },
    { href: "/contact", label: t("nav_contact") },
  ];
  return (
    <header className="sticky top-0 z-40">
      <HeaderNav
        nav={nav}
        more={more}
        locale={locale}
        cartCount={count}
        user={session ? { name: session.name, role: session.role } : null}
        labels={{ register: t("register_short"), login: t("login"), account: t("my_account"), admin: t("admin"), cart: t("cart"), more: t("nav_more") }}
      />
    </header>
  );
}
