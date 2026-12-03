import Link from "next/link";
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
    <div className="flex min-h-screen bg-[#f6f3ee]">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink text-white/80 lg:flex">
        <Link href="/admin" className="px-6 py-6"><Logo light /></Link>
        <AdminNav pending={pending} />
        <div className="mt-auto border-t border-white/10 p-4 text-xs">
          <p className="text-white/50">Signed in as</p>
          <p className="truncate font-medium text-white">{s.name}</p>
          <div className="mt-3 flex gap-3">
            <Link href="/" className="text-gold-light hover:underline">View site ↗</Link>
            <form action={logoutAction}><button className="text-white/60 hover:text-white">Log out</button></form>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-4 border-b border-sand bg-white/90 px-5 py-3 backdrop-blur sm:px-8">
          <div className="lg:hidden"><Link href="/admin"><Logo /></Link></div>
          <EditionSwitcher current={edition.id} editions={editions} />
          <Badge tone={edition.status === "ACTIVE" ? "green" : edition.status === "DRAFT" ? "amber" : "slate"}>{edition.status}</Badge>
          <div className="ml-auto flex items-center gap-4 text-xs">
            <Link href="/admin/mailbox" className="text-stone hover:text-ink">Mailbox</Link>
            <Link href="/" className="text-stone hover:text-ink lg:hidden">Site</Link>
          </div>
        </header>
        <div className="border-b border-sand bg-white px-3 lg:hidden"><AdminNav pending={pending} mobile /></div>
        <main className="flex-1 px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
