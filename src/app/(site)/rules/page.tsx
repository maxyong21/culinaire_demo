import Link from "next/link";
import { FileText, Download } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "Rules & Downloads" };

const FAQ = [
  ["Who can compete?", "Chefs, pastry chefs, bartenders and baristas working in hotels and restaurants in Malaysia, plus students from registered culinary institutions."],
  ["Can one hotel register several competitors at once?", "Yes. Add classes to the cart, assign competitors from your team roster and complete a single checkout."],
  ["What happens when a class is full?", "The class shows “Fully booked”. Slots are released if an application is rejected or left unpaid for 30 minutes."],
  ["How do we pay by invoice?", "Choose “Pay by Invoice” at checkout, transfer the amount, then upload the bank slip under My Account for verification."],
];

export default async function RulesPage() {
  const [{ L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const cats = await db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { classes: true } } } });
  const general = [
    ["General Rules & Regulations", "Eligibility, conduct, hygiene, appeals"],
    ["Registration & Payment Guide", "How to register, fees, refunds, invoices"],
    ["Judging Criteria & Scoring", "Score sheets and medal thresholds"],
  ];
  return (
    <>
      <PageHero variant="minimal" eyebrow={`CM${e.year} · Documents`} title="Rules & FAQ" subtitle="Everything competitors and coordinators need before competition day." />
      <div className="container-x grid gap-16 py-14 lg:grid-cols-[1.3fr_1fr] lg:py-20">
        <div>
          <p className="eyebrow mb-6">General documents</p>
          <ul className="border-t border-line">
            {general.map(([title, sub]) => <DocRow key={title} title={title} sub={sub} />)}
          </ul>
          <p className="eyebrow mb-6 mt-14">Rule books by discipline</p>
          <ul className="border-t border-line">
            {cats.map((c) => <DocRow key={c.id} title={`${L(c, "name")} rule book`} sub={`${c.code} · ${c._count.classes} classes · requirements per class`} />)}
          </ul>
          <p className="mt-6 text-xs text-stone">Demo: documents are placeholders. In production these are uploaded by the secretariat for each edition.</p>
        </div>
        <aside>
          <p className="eyebrow mb-6">Frequently asked</p>
          <div className="border-t border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-display text-lg leading-snug">{q}<span className="mt-1 text-gold transition group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm leading-relaxed text-stone">{a}</p>
              </details>
            ))}
          </div>
          <Link href="/contact" className="btn-link link-u mt-8">More questions? Contact the secretariat</Link>
        </aside>
      </div>
    </>
  );
}

function DocRow({ title, sub }: { title: string; sub: string }) {
  return (
    <li className="flex items-center gap-5 border-b border-line py-5">
      <FileText className="shrink-0 text-gold" size={22} strokeWidth={1.3} aria-hidden />
      <div className="flex-1"><p className="font-medium">{title}</p><p className="mt-0.5 text-xs text-stone">{sub} · PDF</p></div>
      <span className="btn-outline btn-sm cursor-not-allowed opacity-60" aria-disabled="true" title="Placeholder document in demo"><Download size={13} /> PDF</span>
    </li>
  );
}
