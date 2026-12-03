/* Deterministic demo seed for Culinaire Malaysia.
 * All organisations, people, judges and sponsors are FICTIONAL.
 * Imported by prisma/seed.ts (CLI) and the admin "Reset demo data" action. No path aliases here. */
import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// ---------- deterministic PRNG ----------
function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rand = mulberry32(1993);
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const shuffle = <T,>(arr: T[]) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const img = (n: number) => `/seed/p${String(n).padStart(2, "0")}.jpg`;
const D = (s: string) => new Date(s);

// ---------- names ----------
const MALAY_M = ["Ahmad", "Muhammad Hafiz", "Mohd Faizal", "Azlan", "Khairul", "Syafiq", "Amirul", "Hakim", "Ridzuan", "Zulkifli", "Faris", "Irfan"];
const MALAY_F = ["Nurul Aina", "Siti Aishah", "Farah", "Nur Izzati", "Aisyah", "Nadia", "Syazwani", "Hidayah"];
const MALAY_SUR = ["Abdullah", "Ismail", "Rahman", "Hassan", "Omar", "Yusof", "Ibrahim", "Aziz", "Razak", "Kamal"];
const CHINESE = ["Tan Wei Ming", "Lim Jia Hui", "Wong Kok Leong", "Lee Mei Ling", "Chong Kar Wai", "Ng Siew Lan", "Ooi Chee Keong", "Teh Hui Shan", "Goh Boon Huat", "Chan Li Ying", "Yap Jun Hao", "Khoo Pei Wen"];
const INDIAN = ["Ganesh Subramaniam", "Priya Nair", "Arun Krishnan", "Kavitha Raj", "Suresh Muthu", "Deepa Pillai", "Vikram Selvam", "Shalini Devi"];
const EAST = ["Jeffrey Lajim", "Melissa Anak Jimbun", "Daniel Gimbang", "Rosalind Sulang", "Kelvin Juin"];
function personName() {
  const r = rand();
  if (r < 0.45) return rand() < 0.6 ? `${pick(MALAY_M)} bin ${pick(MALAY_SUR)}` : `${pick(MALAY_F)} binti ${pick(MALAY_SUR)}`;
  if (r < 0.75) return pick(CHINESE);
  if (r < 0.92) return pick(INDIAN);
  return pick(EAST);
}
const POSITIONS = ["Commis Chef", "Chef de Partie", "Demi Chef de Partie", "Sous Chef", "Pastry Chef", "Pastry Commis", "Head Bartender", "Barista", "Junior Sous Chef", "Banquet Chef"];
const ic = () => `${int(70, 99)}` + `${String(int(1, 12)).padStart(2, "0")}${String(int(1, 28)).padStart(2, "0")}-${String(int(1, 14)).padStart(2, "0")}-${int(1000, 9999)}`;

// ---------- reference data ----------
const ORGS = [
  { name: "Grand Meridian Kuala Lumpur", city: "Kuala Lumpur", state: "W.P. Kuala Lumpur", member: true },
  { name: "Pearl Bay Resort Penang", city: "Batu Ferringhi", state: "Penang", member: true },
  { name: "Borneo Highlands Hotel", city: "Kota Kinabalu", state: "Sabah", member: true },
  { name: "The Straits Heritage Hotel", city: "Melaka", state: "Melaka", member: true },
  { name: "Seri Andaman Beach Resort", city: "Langkawi", state: "Kedah", member: true },
  { name: "Royal Orchid Putrajaya", city: "Putrajaya", state: "W.P. Putrajaya", member: true },
  { name: "Kinta Valley Grand Hotel", city: "Ipoh", state: "Perak", member: true },
  { name: "Sarawak Riverside Hotel", city: "Kuching", state: "Sarawak", member: true },
  { name: "Menara Eastern & Oriental KL", city: "Kuala Lumpur", state: "W.P. Kuala Lumpur", member: true },
  { name: "Tropicana Lagoon Resort", city: "Port Dickson", state: "Negeri Sembilan", member: false },
  { name: "Cameron Rose Highland Resort", city: "Tanah Rata", state: "Pahang", member: true },
  { name: "Johor Waterfront Hotel", city: "Johor Bahru", state: "Johor", member: true },
  { name: "Bukit Bintang Signature Hotel", city: "Kuala Lumpur", state: "W.P. Kuala Lumpur", member: false },
  { name: "Terengganu Coral Bay Resort", city: "Kuala Terengganu", state: "Terengganu", member: false },
  { name: "Mutiara Garden Hotel Shah Alam", city: "Shah Alam", state: "Selangor", member: true },
  { name: "Genting Peak Grand Hotel", city: "Genting Highlands", state: "Pahang", member: true },
  { name: "Kuantan Sunrise Beach Hotel", city: "Kuantan", state: "Pahang", member: false },
  { name: "Petaling Jaya Grand Palace", city: "Petaling Jaya", state: "Selangor", member: true },
  { name: "Miri Marina Bay Hotel", city: "Miri", state: "Sarawak", member: false },
  { name: "Alor Setar Paddy Fields Resort", city: "Alor Setar", state: "Kedah", member: false },
  { name: "Selangor Culinary Institute", city: "Subang Jaya", state: "Selangor", member: true, type: "INSTITUTION" },
  { name: "Kolej Seni Kulinari Nusantara", city: "Bangi", state: "Selangor", member: true, type: "INSTITUTION" },
  { name: "Penang Academy of Hospitality", city: "George Town", state: "Penang", member: true, type: "INSTITUTION" },
];

type ClassDef = [code: string, en: string, ms: string, type: "INDIVIDUAL" | "TEAM", min: number, max: number, slots: number, mins: number];
const CATEGORIES: { code: string; slug: string; en: string; ms: string; dEn: string; dMs: string; img: number; classes: ClassDef[] }[] = [
  {
    code: "CA", slug: "culinary-arts", en: "Culinary Arts", ms: "Seni Kulinari", img: 2,
    dEn: "Precision plating and creative cuisine judged on taste, technique and presentation.",
    dMs: "Hidangan kreatif yang dinilai dari segi rasa, teknik dan persembahan.",
    classes: [
      ["CA-01", "Plated Appetiser", "Pembuka Selera Berpinggan", "INDIVIDUAL", 1, 1, 40, 60],
      ["CA-02", "Plated Main Course – Fusion", "Hidangan Utama – Fusion", "INDIVIDUAL", 1, 1, 40, 75],
      ["CA-03", "Malaysian Heritage Cuisine", "Masakan Warisan Malaysia", "INDIVIDUAL", 1, 1, 36, 90],
      ["CA-04", "Plant-Based Three-Course Menu", "Menu Tiga Hidangan Berasaskan Tumbuhan", "INDIVIDUAL", 1, 1, 30, 90],
      ["CA-05", "Seafood Signature Plate", "Hidangan Istimewa Makanan Laut", "INDIVIDUAL", 1, 1, 30, 75],
      ["CA-06", "Team Gastronomic Menu", "Menu Gastronomi Berpasukan", "TEAM", 3, 4, 16, 180],
    ],
  },
  {
    code: "PB", slug: "pastry-bakery", en: "Pastry & Bakery", ms: "Pastri & Bakeri", img: 27,
    dEn: "From laminated doughs to tiered showpieces — the art of the pâtissier.",
    dMs: "Daripada doh berlapis hingga kek bertingkat — seni pembuat pastri.",
    classes: [
      ["PB-01", "Plated Dessert", "Pencuci Mulut Berpinggan", "INDIVIDUAL", 1, 1, 40, 60],
      ["PB-02", "Three-Tier Wedding Cake", "Kek Perkahwinan Tiga Tingkat", "INDIVIDUAL", 1, 1, 24, 0],
      ["PB-03", "Artisan Bread Display", "Paparan Roti Artisan", "INDIVIDUAL", 1, 1, 24, 0],
      ["PB-04", "Pralines & Chocolate Bonbons", "Praline & Bonbon Coklat", "INDIVIDUAL", 1, 1, 30, 0],
      ["PB-05", "Modern Entremet", "Entremet Moden", "INDIVIDUAL", 1, 1, 30, 0],
    ],
  },
  {
    code: "LC", slug: "live-cooking", en: "Live Cooking", ms: "Masakan Langsung", img: 5,
    dEn: "Against the clock in front of a live audience — heat, speed and flavour.",
    dMs: "Berlumba dengan masa di hadapan penonton — api, kepantasan dan rasa.",
    classes: [
      ["LC-01", "Nasi Goreng Kampung Challenge", "Cabaran Nasi Goreng Kampung", "INDIVIDUAL", 1, 1, 24, 30],
      ["LC-02", "Wok-Fried Noodles", "Mi Goreng Kuali", "INDIVIDUAL", 1, 1, 30, 30],
      ["LC-03", "Satay & Grill", "Sate & Panggang", "TEAM", 2, 2, 20, 45],
      ["LC-04", "Western Main Course Live", "Hidangan Utama Barat Langsung", "INDIVIDUAL", 1, 1, 30, 60],
      ["LC-05", "Asian Fusion Live", "Fusion Asia Langsung", "INDIVIDUAL", 1, 1, 30, 60],
      ["LC-06", "Young Chef Challenge (Under 23)", "Cabaran Cef Muda (Bawah 23)", "INDIVIDUAL", 1, 1, 40, 60],
    ],
  },
  {
    code: "MX", slug: "mixology", en: "Mixology Challenge", ms: "Cabaran Miksologi", img: 12,
    dEn: "Classic craft, bold signatures and showmanship behind the bar.",
    dMs: "Kemahiran klasik, ciptaan berani dan persembahan di belakang bar.",
    classes: [
      ["MX-01", "Classic Cocktail", "Koktel Klasik", "INDIVIDUAL", 1, 1, 30, 15],
      ["MX-02", "Signature Mocktail", "Mocktail Istimewa", "INDIVIDUAL", 1, 1, 36, 15],
      ["MX-03", "Flair Bartending", "Bartending Flair", "INDIVIDUAL", 1, 1, 12, 10],
      ["MX-04", "Local Botanicals Signature", "Ciptaan Botani Tempatan", "INDIVIDUAL", 1, 1, 24, 15],
    ],
  },
  {
    code: "CC", slug: "coffee", en: "Coffee Connoisseur", ms: "Pakar Kopi", img: 11,
    dEn: "Espresso mastery, latte art and brewing finesse.",
    dMs: "Kepakaran espreso, seni latte dan kehalusan bancuhan.",
    classes: [
      ["CC-01", "Latte Art", "Seni Latte", "INDIVIDUAL", 1, 1, 40, 10],
      ["CC-02", "Barista Challenge", "Cabaran Barista", "INDIVIDUAL", 1, 1, 30, 15],
      ["CC-03", "Manual Brew", "Bancuhan Manual", "INDIVIDUAL", 1, 1, 24, 15],
      ["CC-04", "Coffee Mocktail", "Mocktail Kopi", "INDIVIDUAL", 1, 1, 24, 15],
    ],
  },
  {
    code: "AD", slug: "artistic-displays", en: "Artistic Displays", ms: "Paparan Artistik", img: 14,
    dEn: "Sculpture in sugar, chocolate, ice and produce — edible art at its finest.",
    dMs: "Arca gula, coklat, ais dan hasil tani — seni yang boleh dimakan.",
    classes: [
      ["AD-01", "Fruit & Vegetable Carving", "Ukiran Buah & Sayur", "INDIVIDUAL", 1, 1, 30, 180],
      ["AD-02", "Sugar Showpiece", "Hiasan Gula", "INDIVIDUAL", 1, 1, 16, 0],
      ["AD-03", "Chocolate Showpiece", "Hiasan Coklat", "INDIVIDUAL", 1, 1, 16, 0],
      ["AD-04", "Butter Sculpture", "Arca Mentega", "INDIVIDUAL", 1, 1, 16, 0],
      ["AD-05", "Ice Carving (Team of 2)", "Ukiran Ais (Pasukan 2 Orang)", "TEAM", 2, 2, 12, 120],
    ],
  },
];

const JUDGES = [
  ["Chef Rosli Mahmud", "Chief Judge · WACS A-Certified Judge", "Malaysia", "Over 35 years in five-star kitchens across Asia and the Middle East; led national culinary teams to three Culinary Olympics."],
  ["Chef Annika Lindqvist", "Culinary Arts Jury President", "Sweden", "Former head chef of a Michelin-starred Stockholm restaurant and international competition judge since 2008."],
  ["Chef Henri Dubois", "Pastry Jury President", "France", "Meilleur pâtissier trainer and consultant to luxury hotel groups across Europe and Asia."],
  ["Chef Lim Siew Ping", "Pastry & Artistic Judge", "Singapore", "Award-winning sugar artist and pastry educator with 25 years of competition experience."],
  ["Chef Wan Azizah Karim", "Malaysian Heritage Judge", "Malaysia", "Champion of Nusantara cuisine, author of three cookbooks on Malay heritage recipes."],
  ["Chef Marco Bellini", "Live Cooking Judge", "Italy", "Executive chef and culinary director, specialist in live competition kitchen judging."],
  ["Chef Tomoko Saito", "Culinary Arts Judge", "Japan", "Kaiseki-trained chef and hospitality educator based in Osaka."],
  ["Chef Rajesh Menon", "Live Cooking Judge", "Malaysia", "Corporate executive chef overseeing twelve hotel properties nationwide."],
  ["Daniel Koh", "Mixology Head Judge", "Singapore", "Bar consultant and founder of a top-ranked Asian cocktail bar."],
  ["Aida Rahim", "Coffee Head Judge", "Malaysia", "Certified sensory judge and former national barista champion."],
  ["Chef Peter Hansen", "Artistic Displays Judge", "Denmark", "Ice and chocolate sculptor, multiple world championship medallist."],
  ["Chef Nurul Huda Salleh", "Kitchen & Hygiene Judge", "Malaysia", "Food safety auditor and culinary arts lecturer."],
] as const;

const COMMITTEE = [
  ["Dato' Hj. Kamarul Ariffin", "Organising Chairman"],
  ["Ms. Evelyn Teoh", "Deputy Chairman"],
  ["Chef Rosli Mahmud", "Head of Competition & Judging"],
  ["Mr. Shahrul Nizam", "Secretary-General"],
  ["Ms. Jaclyn Fernandez", "Head of Sponsorship & Partnerships"],
  ["Mr. Ravi Chandran", "Treasurer"],
  ["Chef Lim Siew Ping", "Pastry Competition Director"],
  ["Ms. Nor Azlina Hashim", "Registration & Participant Relations"],
  ["Mr. Bryan Ho", "Logistics & Venue"],
  ["Ms. Farhana Zainal", "Marketing & Communications"],
] as const;

const SPONSORS: [string, string, string][] = [
  ["Aurum Dairy Co.", "#b8893a", "AD"],
  ["Nusantara Rice Mills", "#3f5e4a", "NR"],
  ["Kopi Tiga Bukit", "#6b3e26", "KB"],
  ["Steelcraft Kitchens", "#2f3b48", "SK"],
  ["Blue Orchid Seafood", "#1f5f8b", "BO"],
  ["Golden Palm Oils", "#c58b1a", "GP"],
  ["Cocoa Borneo", "#5a3520", "CB"],
  ["Pure Spring Water", "#3a8fb7", "PS"],
  ["Malaya Spice Traders", "#a8322a", "MS"],
  ["Ferment & Co.", "#7a5a8c", "FC"],
  ["Highland Tea Estates", "#4d7c4f", "HT"],
  ["Sugarcraft Asia", "#c2607d", "SA"],
  ["ProChef Uniforms", "#16130f", "PU"],
  ["FreshFarm Produce", "#5f8f3a", "FF"],
  ["Barista Pro Equipment", "#3d3d3d", "BP"],
  ["Gourmet Asia Magazine", "#8a6424", "GA"],
  ["KL Food Radio", "#d0582c", "KF"],
  ["Hospitality Today", "#2a6f6f", "HT"],
  ["Tourism Partners Network", "#556b8d", "TP"],
  ["Halal Assurance Bureau", "#2f7d4a", "HA"],
];
const SPONSOR_TIERS_ASSIGN = ["TITLE", "PLATINUM", "PLATINUM", "GOLD", "GOLD", "GOLD", "GOLD", "SILVER", "SILVER", "SILVER", "SILVER", "SILVER", "SILVER", "BRONZE", "BRONZE", "MEDIA", "MEDIA", "MEDIA", "MEDIA", "MEDIA"];

const EDITIONS = [
  { year: 2023, ordinal: 15, status: "ARCHIVED", start: "2023-07-12", end: "2023-07-15", venue: "Kuala Lumpur Convention Centre", addr: "Jalan Pinang, 50088 Kuala Lumpur", regO: "2023-01-10", regC: "2023-05-31", theme: "Rediscovering Roots", hero: 2 },
  { year: 2025, ordinal: 16, status: "ARCHIVED", start: "2025-07-16", end: "2025-07-19", venue: "MITEC Kuala Lumpur", addr: "8, Jalan Dutamas 2, 50480 Kuala Lumpur", regO: "2025-01-06", regC: "2025-05-30", theme: "Future of Flavour", hero: 16 },
  { year: 2027, ordinal: 17, status: "ACTIVE", start: "2027-07-14", end: "2027-07-17", venue: "MITEC Kuala Lumpur", addr: "8, Jalan Dutamas 2, 50480 Kuala Lumpur", regO: "2026-11-15", regC: "2027-05-31", theme: "Rooted in Malaysia, Plated for the World", hero: 16 },
] as const;

export async function runSeed(db: PrismaClient, log: (s: string) => void = console.log) {
  rand = mulberry32(1993);
  log("Clearing data…");
  // order matters for FK constraints
  await db.auditLog.deleteMany(); await db.emailLog.deleteMany();
  await db.ticket.deleteMany(); await db.ticketOrder.deleteMany();
  await db.result.deleteMany(); await db.payment.deleteMany();
  await db.entryMember.deleteMany(); await db.entry.deleteMany(); await db.order.deleteMany();
  await db.cartItem.deleteMany(); await db.cart.deleteMany();
  await db.galleryImage.deleteMany(); await db.galleryAlbum.deleteMany(); await db.newsPost.deleteMany();
  await db.editionSponsor.deleteMany(); await db.sponsor.deleteMany();
  await db.editionJudge.deleteMany(); await db.judge.deleteMany();
  await db.committeeMember.deleteMany(); await db.scheduleItem.deleteMany();
  await db.competitionClass.deleteMany(); await db.category.deleteMany(); await db.edition.deleteMany();
  await db.participant.deleteMany(); await db.user.deleteMany(); await db.organization.deleteMany();

  const pw = await bcrypt.hash("Demo@2027", 8);

  // ---- organisations + participants ----
  log("Organisations & participants…");
  const orgs: { id: string; name: string; isMember: boolean; participants: { id: string; fullName: string }[] }[] = [];
  for (const o of ORGS) {
    const slug = o.name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 14);
    const org = await db.organization.create({
      data: {
        name: o.name, type: (o as { type?: string }).type ?? "HOTEL", isMember: o.member, city: o.city, state: o.state,
        contactEmail: `events@${slug}.demo`, phone: `+60 3-${int(2000, 9999)} ${int(1000, 9999)}`,
        address: `${int(1, 200)}, Jalan ${pick(["Sultan Ismail", "Ampang", "Tun Razak", "Pantai", "Merdeka", "Bukit", "Pahlawan"])}, ${o.city}`,
      },
    });
    const n = o.name.startsWith("Seri Andaman") ? 6 : int(5, 9);
    const participants = [];
    for (let i = 0; i < n; i++) {
      const fullName = personName();
      participants.push(await db.participant.create({
        data: { organizationId: org.id, fullName, icOrPassport: ic(), position: (o as { type?: string }).type === "INSTITUTION" ? "Student" : pick(POSITIONS), email: `${fullName.split(" ")[0].toLowerCase()}${int(1, 99)}@${slug}.demo`, phone: `+60 1${int(0, 9)}-${int(100, 999)} ${int(1000, 9999)}` },
        select: { id: true, fullName: true },
      }));
    }
    orgs.push({ id: org.id, name: org.name, isMember: org.isMember, participants });
  }
  const grand = orgs[0], seri = orgs[4];

  // ---- users ----
  const admin = await db.user.create({ data: { email: "admin@demo.culinaire.my", passwordHash: pw, name: "Nor Azlina (Secretariat)", role: "ADMIN" } });
  const chef = await db.user.create({ data: { email: "chef@grandmeridian.demo", passwordHash: pw, name: "Chef Aaron Tan", role: "PARTICIPANT", organizationId: grand.id } });
  await db.user.create({ data: { email: "newhotel@demo.culinaire.my", passwordHash: pw, name: "Melissa Wong", role: "PARTICIPANT", organizationId: seri.id } });
  const orgUsers: Record<string, string> = { [grand.id]: chef.id };
  for (const o of orgs) {
    if (orgUsers[o.id] || o.id === seri.id) continue;
    const u = await db.user.create({ data: { email: `coordinator${orgs.indexOf(o) + 1}@hotels.demo`, passwordHash: pw, name: personName(), role: "PARTICIPANT", organizationId: o.id } });
    orgUsers[o.id] = u.id;
  }

  // ---- judges & sponsors (shared across editions) ----
  const judges = [];
  for (const [name, title, country, bio] of JUDGES) {
    judges.push(await db.judge.create({ data: { name, title, country, bioEn: bio, bioMs: bio, credentials: title } }));
  }
  const sponsors = [];
  for (const [name, color, initials] of SPONSORS) {
    sponsors.push(await db.sponsor.create({ data: { name, color, initials, website: `https://example.com/${name.toLowerCase().replace(/[^a-z]+/g, "-")}` } }));
  }

  // ---- editions ----
  const editionIds: Record<number, string> = {};
  const classIds: Record<number, Record<string, { id: string; fee: number; feeM: number; type: string; min: number; max: number }>> = {};
  for (const e of EDITIONS) {
    log(`Edition CM${e.year}…`);
    const ed = await db.edition.create({
      data: {
        year: e.year, slug: `cm${e.year}`, name: `Culinaire Malaysia ${e.year}`, ordinal: e.ordinal, theme: e.theme, status: e.status,
        startDate: D(`${e.start}T09:00:00+08:00`), endDate: D(`${e.end}T18:00:00+08:00`),
        venueName: e.venue, venueAddress: e.addr,
        regOpensAt: D(`${e.regO}T09:00:00+08:00`), regClosesAt: D(`${e.regC}T23:59:00+08:00`),
        bannerEn: e.status === "ACTIVE" ? "Early-bird: hotel members save up to 30% on entry fees." : null,
        bannerMs: e.status === "ACTIVE" ? "Harga awal: ahli hotel jimat sehingga 30% yuran penyertaan." : null,
        summaryEn: `The ${e.ordinal}th Culinaire Malaysia brings together the nation's top hotel chefs, pastry artists, bartenders and baristas under the theme "${e.theme}".`,
        summaryMs: `Culinaire Malaysia ke-${e.ordinal} menghimpunkan cef hotel, artis pastri, bartender dan barista terbaik negara dengan tema "${e.theme}".`,
        heroImage: img(e.hero),
      },
    });
    editionIds[e.year] = ed.id;
    classIds[e.year] = {};
    const feeBump = e.year === 2027 ? 1 : e.year === 2025 ? 0.9 : 0.8;
    let ci = 0;
    for (const [cIdx, c] of CATEGORIES.entries()) {
      const cat = await db.category.create({
        data: { editionId: ed.id, slug: c.slug, code: c.code, nameEn: c.en, nameMs: c.ms, descriptionEn: c.dEn, descriptionMs: c.dMs, image: img(c.img), sortOrder: cIdx },
      });
      for (const [k, [code, en, ms, type, min, max, slots, mins]] of c.classes.entries()) {
        const base = type === "TEAM" ? 60000 : c.code === "AD" || code === "PB-02" ? 35000 : 22000;
        const feeM = Math.round((base * feeBump) / 1000) * 1000;
        const fee = Math.round((feeM * 1.4) / 1000) * 1000;
        const cls = await db.competitionClass.create({
          data: {
            editionId: ed.id, categoryId: cat.id, code, nameEn: en, nameMs: ms, entryType: type, minTeamSize: min, maxTeamSize: max,
            descriptionEn: `${en}: ${mins ? `${mins}-minute practical` : "static display, set up on competition day"}. ${type === "TEAM" ? `Teams of ${min}${max > min ? `–${max}` : ""} competitors.` : "Individual entry."} Judged to WACS guidelines on taste, technique, hygiene and presentation.`,
            descriptionMs: `${ms}: ${mins ? `amali ${mins} minit` : "paparan statik"}. ${type === "TEAM" ? `Pasukan ${min}${max > min ? `–${max}` : ""} peserta.` : "Penyertaan individu."} Dinilai mengikut garis panduan WACS.`,
            feeMember: feeM, feeNonMember: fee, slotLimit: slots, maxEntriesPerOrg: type === "TEAM" ? 1 : 3, durationMins: mins, sortOrder: k,
          },
        });
        classIds[e.year][code] = { id: cls.id, fee, feeM, type, min, max };
        ci++;
      }
    }

    // judges / committee / sponsors per edition
    const jset = e.year === 2023 ? judges.slice(0, 10) : judges;
    for (const [i, j] of jset.entries()) await db.editionJudge.create({ data: { editionId: ed.id, judgeId: j.id, role: i === 0 ? "Chief Judge" : "Judge", sortOrder: i } });
    for (const [i, [name, position]] of COMMITTEE.entries()) {
      await db.committeeMember.create({ data: { editionId: ed.id, name: e.year === 2023 && i === 1 ? "Mr. Alvin Ong" : name, position, organisation: "Malaysian Association of Hotel Professionals (demo)", sortOrder: i } });
    }
    const sp = e.year === 2023 ? sponsors.slice(0, 16) : sponsors;
    for (const [i, s] of sp.entries()) await db.editionSponsor.create({ data: { editionId: ed.id, sponsorId: s.id, tier: SPONSOR_TIERS_ASSIGN[i], sortOrder: i } });

    // schedule (all editions, so cloning has a template)
    const cats = await db.category.findMany({ where: { editionId: ed.id } });
    const catBy = Object.fromEntries(cats.map((c) => [c.code, c.id]));
    const days = [0, 1, 2, 3].map((d) => new Date(new Date(`${e.start}T00:00:00+08:00`).getTime() + d * 86400000));
    const S: [number, string, string, string, string, string, string, string | null][] = [
      [0, "08:00", "09:30", "Competitor registration & kitchen briefing", "Pendaftaran peserta & taklimat dapur", "Hall 1 Foyer", "BREAK", null],
      [0, "10:00", "11:00", "Official opening ceremony", "Majlis perasmian", "Main Stage", "CEREMONY", null],
      [0, "11:00", "18:00", "Live Cooking heats (LC-01 to LC-03)", "Saringan Masakan Langsung (LC-01 hingga LC-03)", "Live Kitchen Arena", "COMPETITION", "LC"],
      [0, "09:00", "17:00", "Artistic Displays judging", "Penjurian Paparan Artistik", "Hall 2 Display Gallery", "COMPETITION", "AD"],
      [1, "09:00", "17:00", "Culinary Arts plated classes", "Kelas hidangan Seni Kulinari", "Hall 1 Kitchens", "COMPETITION", "CA"],
      [1, "10:00", "16:00", "Coffee Connoisseur rounds", "Pusingan Pakar Kopi", "Coffee Stage", "COMPETITION", "CC"],
      [1, "15:00", "16:00", "Masterclass: Modern Malaysian Plating", "Kelas induk: Persembahan Hidangan Malaysia Moden", "Demo Theatre", "TALK", null],
      [2, "09:00", "17:00", "Pastry & Bakery classes", "Kelas Pastri & Bakeri", "Pastry Pavilion", "COMPETITION", "PB"],
      [2, "11:00", "18:00", "Mixology Challenge", "Cabaran Miksologi", "Bar Stage", "COMPETITION", "MX"],
      [2, "11:00", "18:00", "Live Cooking finals (LC-04 to LC-06)", "Final Masakan Langsung (LC-04 hingga LC-06)", "Live Kitchen Arena", "COMPETITION", "LC"],
      [3, "10:00", "13:00", "Team Gastronomic Menu (CA-06)", "Menu Gastronomi Berpasukan (CA-06)", "Restaurant of Nations", "COMPETITION", "CA"],
      [3, "15:00", "16:00", "Judges' debrief & feedback session", "Sesi maklum balas hakim", "Demo Theatre", "TALK", null],
      [3, "19:30", "22:30", "Awards Gala Night", "Malam Gala Anugerah", "Grand Ballroom", "CEREMONY", null],
    ];
    for (const [d, st, et, en, ms, loc, type, cat] of S) {
      await db.scheduleItem.create({ data: { editionId: ed.id, day: days[d], startTime: st, endTime: et, titleEn: en, titleMs: ms, location: loc, type, categoryId: cat ? catBy[cat] : null } });
    }
  }

  // ---- results for archived editions ----
  log("Results & Hall of Fame…");
  const hotelOrgs = orgs.filter((o) => !o.name.includes("Institute") && !o.name.includes("Kolej") && !o.name.includes("Academy"));
  const weighted = [grand, grand, grand, orgs[1], orgs[1], orgs[2], orgs[3], orgs[5], orgs[8], ...hotelOrgs];
  for (const year of [2023, 2025]) {
    for (const [code, c] of Object.entries(classIds[year])) {
      const n = int(6, 12);
      const scored = Array.from({ length: n }, () => int(6200, 9800) / 100).sort((a, b) => b - a);
      for (const [i, score] of scored.entries()) {
        const org = code === "LC-06" && rand() < 0.5 ? pick(orgs.slice(20)) : pick(weighted);
        const award = score >= 90 ? "GOLD" : score >= 80 ? "SILVER" : score >= 70 ? "BRONZE" : "DIPLOMA";
        const winnerName = c.type === "TEAM" ? `Team ${org.name.split(" ")[0]} (${Array.from({ length: c.min }, () => personName().split(" ")[0]).join(", ")})` : pick(org.participants).fullName;
        await db.result.create({ data: { editionId: editionIds[year], classId: c.id, award, score, isBestInClass: i === 0 && score >= 90, winnerName, organizationName: org.name } });
      }
    }
  }

  // ---- registrations for CM2027 ----
  log("Registrations for CM2027…");
  const cls27 = classIds[2027];
  const allCodes = Object.keys(cls27);
  const HOT = ["LC-01", "MX-03"]; // classes we drive to near-full / full
  let orderSeq = 100;
  const statusPlan = [
    "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED", "APPROVED",
    "SUBMITTED", "SUBMITTED", "SUBMITTED", "SUBMITTED", "SUBMITTED", "SUBMITTED", "SUBMITTED", "SUBMITTED",
    "PARTIALLY_APPROVED", "PARTIALLY_APPROVED", "PARTIALLY_APPROVED", "REJECTED", "REJECTED",
    "INVOICE", "INVOICE", "INVOICE", "INVOICE", "PENDING_PAYMENT", "FAILED", "PENDING_PAYMENT", "CANCELLED",
    "APPROVED", "SUBMITTED", "APPROVED", "SUBMITTED", "APPROVED", "SUBMITTED", "APPROVED", "APPROVED", "SUBMITTED",
  ];
  const entryCounters: Record<string, number> = {};
  const orgClassCount: Record<string, number> = {};
  const baseTime = Date.now();
  for (const [idx, plan] of statusPlan.entries()) {
    const org = idx < 3 ? grand : orgs.filter((o) => o.id !== seri.id)[(idx * 7) % (orgs.length - 1)];
    const userId = orgUsers[org.id];
    const isPendingish = plan === "PENDING_PAYMENT" || plan === "FAILED";
    const pool = shuffle(allCodes.filter((c) => !(isPendingish && HOT.includes(c))));
    const codes: string[] = [];
    if (!isPendingish && plan !== "CANCELLED" && plan !== "REJECTED" && idx % 2 === 0) codes.push(HOT[idx % 4 === 0 ? 0 : 1]);
    for (const c of pool) { if (codes.length >= int(2, 5)) break; if (!codes.includes(c)) codes.push(c); }

    const created = new Date(baseTime - (statusPlan.length - idx) * 3600000 * 14);
    const method = plan === "INVOICE" ? "INVOICE" : pick(["FPX", "FPX", "CARD", "EWALLET"]);
    const orderStatus = plan === "INVOICE" ? "SUBMITTED" : plan === "FAILED" ? "PENDING_PAYMENT" : plan;
    let total = 0;
    const entryData: { classId: string; fee: number; status: string; entryNo: string | null; rejectionReason: string | null; members: string[] }[] = [];
    for (const [k, code] of codes.entries()) {
      const c = cls27[code];
      const key = `${org.id}:${code}`;
      if ((orgClassCount[key] ?? 0) >= (c.type === "TEAM" ? 1 : 3)) continue;
      orgClassCount[key] = (orgClassCount[key] ?? 0) + 1;
      const fee = org.isMember ? c.feeM : c.fee;
      total += fee;
      let st = "PENDING";
      if (plan === "APPROVED") st = "APPROVED";
      if (plan === "REJECTED") st = "REJECTED";
      if (plan === "CANCELLED") st = "WITHDRAWN";
      if (plan === "PARTIALLY_APPROVED") st = k === codes.length - 1 ? "REJECTED" : "APPROVED";
      let entryNo = null;
      if (st === "APPROVED") { entryCounters[code] = (entryCounters[code] ?? 0) + 1; entryNo = `${code}-${String(entryCounters[code]).padStart(3, "0")}`; }
      const members = shuffle(org.participants).slice(0, c.min).map((p) => p.id);
      entryData.push({ classId: c.id, fee, status: st, entryNo, rejectionReason: st === "REJECTED" ? pick(["Competitor exceeds age limit for this class.", "Incomplete recipe submission.", "Duplicate entry for the same competitor."]) : null, members });
    }
    if (!entryData.length) continue;
    orderSeq++;
    const order = await db.order.create({
      data: {
        orderNo: `CM27-${String(orderSeq).padStart(6, "0")}`, editionId: editionIds[2027], userId, organizationId: org.id,
        status: orderStatus, paymentMethod: method, total,
        billingName: org.name, billingEmail: `events@${org.name.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 14)}.demo`, billingPhone: "+60 3-2141 8000",
        billingAddress: `${org.name}, Malaysia`,
        submittedAt: orderStatus === "PENDING_PAYMENT" ? null : created,
        reviewedAt: ["APPROVED", "PARTIALLY_APPROVED", "REJECTED"].includes(orderStatus) ? new Date(created.getTime() + 86400000) : null,
        createdAt: isPendingish ? new Date() : created,
        entries: {
          create: entryData.map((e) => ({
            classId: e.classId, fee: e.fee, status: e.status, entryNo: e.entryNo, rejectionReason: e.rejectionReason,
            members: { create: e.members.map((pid, i) => ({ participantId: pid, isCaptain: i === 0 })) },
          })),
        },
      },
    });
    const payStatus = plan === "INVOICE" ? "AWAITING_VERIFICATION" : plan === "PENDING_PAYMENT" ? "PENDING" : plan === "FAILED" ? "FAILED" : "SUCCESS";
    await db.payment.create({
      data: {
        orderId: order.id, method, status: payStatus, amount: total,
        channel: method === "FPX" ? "Maybank2u" : method === "EWALLET" ? "Touch 'n Go eWallet" : method === "CARD" ? "Visa •••• 4242" : null,
        gatewayRef: payStatus === "SUCCESS" ? `MOCK-${method}-${int(100000, 999999)}` : null,
        failureReason: payStatus === "FAILED" ? "Insufficient funds (simulated)" : null,
        proofUrl: plan === "INVOICE" && idx % 2 === 1 ? "/seed/proof-sample.svg" : null,
        paidAt: payStatus === "SUCCESS" ? created : null,
      },
    });
  }

  // Tune HOT classes: LC-01 one slot left, MX-03 fully booked (counts only non-expiring statuses)
  for (const [code, extra] of [["LC-01", 1], ["MX-03", 0]] as const) {
    const used = await db.entry.count({ where: { classId: cls27[code].id, status: { in: ["PENDING", "APPROVED"] }, order: { status: { notIn: ["CANCELLED", "REJECTED", "PENDING_PAYMENT"] } } } });
    await db.competitionClass.update({ where: { id: cls27[code].id }, data: { slotLimit: used + extra } });
  }
  // A few more classes partly filled for a realistic catalogue is already achieved by random orders.

  // ---- news ----
  log("News, gallery, tickets…");
  const NEWS = [
    ["cm2027-registration-now-open", "Registration for Culinaire Malaysia 2027 is now open", "Pendaftaran Culinaire Malaysia 2027 kini dibuka", "Hotels and institutions can now register competitors online for all 30 classes — no more paper forms.", 16, 2027, "2026-11-15", true],
    ["cm2027-theme-announced", "CM2027 theme: “Rooted in Malaysia, Plated for the World”", "Tema CM2027: “Berakar di Malaysia, Dihidang untuk Dunia”", "The 17th edition celebrates heritage ingredients reinterpreted through modern technique.", 2, 2027, "2026-10-02", false],
    ["new-coffee-and-mixology-classes", "New Local Botanicals class joins the Mixology Challenge", "Kelas Botani Tempatan baharu dalam Cabaran Miksologi", "Bartenders will showcase Malaysian herbs, spices and fruits in a signature serve.", 26, 2027, "2026-09-18", false],
    ["international-jury-confirmed", "International jury of 12 confirmed for 2027", "12 hakim antarabangsa disahkan untuk 2027", "Judges from Sweden, France, Japan, Italy, Denmark, Singapore and Malaysia will lead the panel.", 1, 2027, "2026-08-30", false],
    ["cm2025-results-announced", "CM2025 results: Grand Meridian KL takes Overall Champion", "Keputusan CM2025: Grand Meridian KL juara keseluruhan", "Over 900 competitors, 30 classes and a record 41 gold medals at MITEC.", 29, 2025, "2025-07-20", false],
    ["cm2025-gala-night-highlights", "Gala Night highlights from Culinaire Malaysia 2025", "Sorotan Malam Gala Culinaire Malaysia 2025", "Relive the moments from the awards night in our photo gallery.", 6, 2025, "2025-07-22", false],
    ["young-chef-challenge-spotlight", "Spotlight: the rise of the Young Chef Challenge", "Sorotan: Cabaran Cef Muda", "Culinary students continue to impress judges in the under-23 class.", 17, 2025, "2025-03-12", false],
    ["cm2023-recap", "CM2023 recap: Rediscovering Roots", "Imbasan CM2023: Rediscovering Roots", "A look back at the 15th edition at the Kuala Lumpur Convention Centre.", 7, 2023, "2023-07-25", false],
  ] as const;
  for (const [slug, tEn, tMs, ex, im, yr, date, pinned] of NEWS) {
    await db.newsPost.create({
      data: {
        slug, titleEn: tEn, titleMs: tMs, excerptEn: ex, excerptMs: ex, cover: img(im), coverAlt: tEn, isPinned: pinned,
        editionId: editionIds[yr], publishedAt: D(`${date}T10:00:00+08:00`),
        bodyEn: `<p>${ex}</p><p>Culinaire Malaysia, held every two years since 1993, is the country's premier culinary competition for hotel professionals and culinary students. The competition is organised by the association together with industry partners and is judged according to international standards.</p><h3>What this means for competitors</h3><ul><li>Online registration with real-time slot availability</li><li>One checkout for multiple competitors and classes</li><li>Status tracking and digital entry passes</li></ul><p>For enquiries, contact the secretariat via the Contact page.</p>`,
        bodyMs: `<p>${ex}</p><p>Culinaire Malaysia, yang diadakan setiap dua tahun sejak 1993, ialah pertandingan kulinari utama negara untuk profesional hotel dan pelajar kulinari.</p>`,
      },
    });
  }

  // ---- gallery ----
  const GAL = [[1, 2, 3, 5, 15, 16, 19, 20, 21, 30, 8, 23], [9, 10, 11, 12, 13, 24, 25, 26, 27, 28, 6, 29]];
  for (const year of [2023, 2025]) {
    for (const [ai, title] of ["Competition Kitchens", "Showpieces, Bar & Gala"].entries()) {
      const album = await db.galleryAlbum.create({ data: { editionId: editionIds[year], title } });
      const ids = year === 2023 ? GAL[ai].slice().reverse() : GAL[ai];
      for (const [i, n] of ids.entries()) await db.galleryImage.create({ data: { albumId: album.id, url: img(n), alt: `${title} at Culinaire Malaysia ${year} — photo ${i + 1}`, sortOrder: i } });
    }
  }

  // ---- visitor tickets ----
  for (let i = 0; i < 18; i++) {
    const g = int(0, 3), s = g === 0 ? int(1, 4) : int(0, 2);
    const name = personName();
    await db.ticketOrder.create({
      data: {
        orderNo: `TK27-${String(5000 + i)}`, editionId: editionIds[2027], buyerName: name, buyerEmail: `${name.split(" ")[0].toLowerCase()}@visitor.demo`,
        institution: s ? pick(["UiTM Puncak Alam", "Taylor's University", "Selangor Culinary Institute"]) : null,
        status: "PAID", method: pick(["FPX", "CARD", "EWALLET"]), total: g * 1500 + s * 1000,
        tickets: { create: [...Array(g).fill("GENERAL"), ...Array(s).fill("STUDENT")].map((type) => ({ type })) },
      },
    });
  }

  await db.emailLog.create({ data: { to: "chef@grandmeridian.demo", subject: "Welcome to Culinaire Malaysia 2027", template: "welcome", html: `<div style="font-family:Arial;padding:24px"><h2>Welcome!</h2><p>Your hotel account is ready. Browse the 30 competition classes and register your team online.</p></div>` } });
  await db.auditLog.create({ data: { actor: admin.email, entity: "Edition", entityId: editionIds[2027], action: "ACTIVATED", detail: "CM2027 set as active edition" } });
  log("✔ Seed complete");
}
