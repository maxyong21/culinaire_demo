/**
 * Presentation imagery (UI only). Database image fields are left untouched; these curated
 * photographs are used for redesigned presentation sections, falling back to DB values.
 */
const CATEGORY_IMAGE: Record<string, string> = {
  CA: "/seed/cm-plated-dark.jpg",
  PB: "/seed/cm-caramel-pour.jpg",
  LC: "/seed/cm-satay-grill.jpg",
  MX: "/seed/cm-cocktail-dark.jpg",
  CC: "/seed/cm-latte-art.jpg",
  AD: "/seed/cm-chocolate.jpg",
};

export const categoryImage = (code: string, fallback: string) => CATEGORY_IMAGE[code] ?? fallback;

/** Anonymous craft "portraits" (no identifiable faces) — used for fictional jury & committee. */
const PORTRAITS: { src: string; pos: string }[] = [
  { src: "/seed/cm-chef-pass.jpg", pos: "50% 35%" },
  { src: "/seed/cm-plating-hands.jpg", pos: "55% 60%" },
  { src: "/seed/p05.jpg", pos: "50% 50%" },
  { src: "/seed/cm-pour-over.jpg", pos: "40% 50%" },
  { src: "/seed/p26.jpg", pos: "50% 40%" },
  { src: "/seed/cm-caramel-pour.jpg", pos: "50% 30%" },
];
export const portraitFor = (i: number) => PORTRAITS[i % PORTRAITS.length];

export const IMG = {
  hero: "/seed/cm-flame-wok.jpg",
  intro: "/seed/cm-plating-hands.jpg",
  introSmall: "/seed/cm-bonbons.jpg",
  jury: "/seed/cm-chef-pass.jpg",
  heritage: "/seed/cm-dining-room.jpg",
  news: "/seed/cm-noodle-bowl.jpg",
  tickets: "/seed/cm-bar-interior.jpg",
  schedule: "/seed/cm-flame-wok.jpg",
  about: "/seed/cm-banana-leaf.jpg",
  rules: "/seed/cm-plating-hands.jpg",
  contact: "/seed/cm-dining-room.jpg",
  sponsors: "/seed/cm-bar-interior.jpg",
  committee: "/seed/cm-chef-pass.jpg",
  hof: "/seed/cm-bonbons.jpg",
  editions: "/seed/cm-nasi-goreng.jpg",
  auth: "/seed/cm-plating-hands.jpg",
  register: "/seed/cm-ayam-goreng.jpg",
  competition: "/seed/cm-plated-dark.jpg",
};
