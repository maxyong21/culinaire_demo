import "server-only";
import { cookies } from "next/headers";

export type Locale = "en" | "ms";
export const LOCALE_COOKIE = "cm_locale";

const dict = {
  en: {
    nav_home: "Home",
    nav_about: "About",
    nav_competition: "Competition",
    nav_schedule: "Schedule",
    nav_judges: "Judges",
    nav_sponsors: "Sponsors",
    nav_news: "News",
    nav_hof: "Hall of Fame",
    nav_archive: "Archive",
    nav_tickets: "Tickets",
    nav_contact: "Contact",
    register_compete: "Register to Compete",
    buy_ticket: "Buy Visitor Ticket",
    reg_open: "Registration is open",
    reg_closing: "Registration closing soon",
    reg_closed: "Registration is closed",
    reg_upcoming: "Registration opens soon",
    closes_on: "Closes",
    opens_on: "Opens",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    seconds: "Seconds",
    countdown_to: "Countdown to",
    categories: "Competition Categories",
    categories_sub: "Six disciplines, thirty classes, one stage for Malaysia's finest culinary talent.",
    view_classes: "View classes",
    slots_left: "slots left",
    full: "Fully booked",
    add_to_cart: "Add to cart",
    cart: "Cart",
    checkout: "Checkout",
    latest_news: "Latest News",
    view_all: "View all",
    our_judges: "Meet the Judges",
    partners: "Our Partners",
    all_partners: "View all partners",
    past_editions: "Past Editions",
    since: "Since 1993",
    login: "Log in",
    logout: "Log out",
    my_account: "My Account",
    admin: "Admin",
    member: "Member",
    non_member: "Non-member",
    per_entry: "per entry",
    team: "Team",
    individual: "Individual",
    programme: "Event Programme",
  },
  ms: {
    nav_home: "Utama",
    nav_about: "Tentang",
    nav_competition: "Pertandingan",
    nav_schedule: "Jadual",
    nav_judges: "Hakim",
    nav_sponsors: "Penaja",
    nav_news: "Berita",
    nav_hof: "Dewan Kemasyhuran",
    nav_archive: "Arkib",
    nav_tickets: "Tiket",
    nav_contact: "Hubungi",
    register_compete: "Daftar Bertanding",
    buy_ticket: "Beli Tiket Pelawat",
    reg_open: "Pendaftaran dibuka",
    reg_closing: "Pendaftaran akan ditutup",
    reg_closed: "Pendaftaran ditutup",
    reg_upcoming: "Pendaftaran akan dibuka",
    closes_on: "Tutup",
    opens_on: "Dibuka",
    days: "Hari",
    hours: "Jam",
    minutes: "Minit",
    seconds: "Saat",
    countdown_to: "Kiraan detik ke",
    categories: "Kategori Pertandingan",
    categories_sub: "Enam disiplin, tiga puluh kelas, satu pentas untuk bakat kulinari terbaik Malaysia.",
    view_classes: "Lihat kelas",
    slots_left: "slot berbaki",
    full: "Penuh",
    add_to_cart: "Tambah ke troli",
    cart: "Troli",
    checkout: "Bayar",
    latest_news: "Berita Terkini",
    view_all: "Lihat semua",
    our_judges: "Barisan Hakim",
    partners: "Rakan Kongsi Kami",
    all_partners: "Lihat semua rakan kongsi",
    past_editions: "Edisi Lalu",
    since: "Sejak 1993",
    login: "Log masuk",
    logout: "Log keluar",
    my_account: "Akaun Saya",
    admin: "Admin",
    member: "Ahli",
    non_member: "Bukan ahli",
    per_entry: "setiap penyertaan",
    team: "Pasukan",
    individual: "Individu",
    programme: "Atur Cara Acara",
  },
} as const;

export type DictKey = keyof (typeof dict)["en"];

export async function getLocale(): Promise<Locale> {
  const c = await cookies();
  return c.get(LOCALE_COOKIE)?.value === "ms" ? "ms" : "en";
}

export async function getT() {
  const locale = await getLocale();
  const t = (k: DictKey) => dict[locale][k] ?? dict.en[k];
  /** pick a bilingual field pair, e.g. L(obj, "name") → obj.nameEn / obj.nameMs */
  const L = <T extends Record<string, unknown>>(o: T, base: string) =>
    String((locale === "ms" ? o[`${base}Ms`] : o[`${base}En`]) ?? o[`${base}En`] ?? "");
  return { t, L, locale };
}
