import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { getAdminEdition } from "@/server/edition";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/site/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { EditionSwitcher } from "@/components/admin/EditionSwitcher";
import { Badge } from "@/components/ui/Badge";

export const metadata = { title: { default: "Admin", template: "%s · CM Admin" } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const [edition, editions, pending] = await Promise.all([
    getAdminEdition(),
    db.edition.findMany({ orderBy: { year: "desc" }, select: { id: true, year: true, status: true } }),
    db.order.count({ where: { status: "SUBMITTED" } }),
  ]);
  return (
    <div className="flex min-h-screen bg-[#f6f2ea]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-charcoal-deep text-ivory/75 lg:flex">
        <Link href="/admin" className="block border-b border-white/[0.07] px-6 py-6"><Logo light /></Link>
        <p className="px-6 pb-2 pt-6 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-gold-light/70">Secretariat console</p>
        <AdminNav pending={pending} />
        <div className="mt-auto border-t border-white/[0.07] p-5 text-xs">
          <p className="text-[10px] uppercase tracking-[0.18em] text-ivory/40">Signed in</p>
          <p className="mt-1 truncate font-medium text-ivory">{s.name}</p>
          <div className="mt-4 flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-1 text-gold-light hover:text-ivory">Public site <ArrowUpRight size={12} /></Link>
            <form action={logoutAction}><button className="text-ivory/55 hover:text-ivory">Log out</button></form>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-4 border-b border-line bg-white/95 px-5 py-3.5 backdrop-blur sm:px-10">
          <div className="lg:hidden"><Link href="/admin"><Logo compact /></Link></div>
          <EditionSwitcher current={edition.id} editions={editions} />
          <Badge tone={edition.status === "ACTIVE" ? "green" : edition.status === "DRAFT" ? "amber" : "slate"}>{edition.status}</Badge>
          <div className="ml-auto flex items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <Link href="/admin/mailbox" className="inline-flex items-center gap-1.5 text-stone hover:text-ink"><Mail size={14} /> Mailbox</Link>
            <Link href="/" className="text-stone hover:text-ink lg:hidden">Site</Link>
          </div>
        </header>
        <div className="border-b border-line bg-white px-3 lg:hidden"><AdminNav pending={pending} mobile /></div>
        <main className="flex-1 px-5 py-10 sm:px-10">{children}</main>
      </div>
    </div>
  );
}
