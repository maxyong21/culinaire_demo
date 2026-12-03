import { FileText, Download } from "lucide-react";
import { db } from "@/lib/db";
import { getT } from "@/lib/i18n";
import { getActiveEdition } from "@/server/edition";
import { PageHero } from "@/components/site/PageHero";

export const metadata = { title: "Rules & Downloads" };

export default async function RulesPage() {
  const [{ L }, e] = await Promise.all([getT(), getActiveEdition()]);
  if (!e) return null;
  const cats = await db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { classes: true } } } });
  const docs = [
    ["General Rules & Regulations", "Eligibility, conduct, hygiene, appeals", "1.2 MB"],
    ["Registration & Payment Guide", "How to register, fees, refunds, invoices", "640 KB"],
    ["Judging Criteria (WACS)", "Scoring sheets and medal thresholds", "880 KB"],
    ...cats.map((c) => [`${L(c, "name")} Rule Book`, `${c._count.classes} classes · requirements per class`, "1.0 MB"]),
  ];
  return (
    <>
      <PageHero eyebrow={`CM${e.year}`} title="Rules & Downloads" subtitle="Everything competitors and coordinators need before competition day." image="/seed/p03.jpg" />
      <div className="container-x py-16">
        <ul className="grid gap-4 md:grid-cols-2">
          {docs.map(([title, sub, size]) => (
            <li key={title} className="card flex items-center gap-4 p-5">
              <FileText className="shrink-0 text-gold" size={28} strokeWidth={1.4} aria-hidden />
              <div className="flex-1"><p className="font-medium">{title}</p><p className="text-xs text-stone">{sub} · PDF · {size}</p></div>
              <a href="#" className="btn-outline btn-sm" aria-label={`Download ${title} (demo placeholder)`}><Download size={14} /> PDF</a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-stone">Demo: PDF files are placeholders. In production these are uploaded by the secretariat per edition.</p>
      </div>
    </>
  );
}
