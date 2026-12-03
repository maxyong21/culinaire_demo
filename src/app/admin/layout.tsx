"use client";
import Link from "next/link";
import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Mail } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { logout } from "@/lib/demo/actions";
import { Guard } from "@/components/site/Guard";
import { Logo } from "@/components/site/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { EditionSwitcher } from "@/components/admin/EditionSwitcher";
import { Badge } from "@/components/ui/Badge";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={null}><Guard role="ADMIN"><Shell>{children}</Shell></Guard></Suspense>;
}

function Shell({ children }: { children: React.ReactNode }) {
  const { session, db, adminEd: edition } = useApp();
  const router = useRouter();
  const s = session!;
  const editions = sortBy(db.editions, (e) => e.year, -1).map((e) => ({ id: e.id, year: e.year, status: e.status }));
  const pending = db.orders.filter((o) => o.status === "SUBMITTED").length;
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
            <button onClick={() => { logout(); router.push("/"); }} className="text-ivory/55 hover:text-ivory">Log out</button>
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
        <main className="flex-1 px-5 py-10 sm:px-10"><Suspense fallback={null}>{children}</Suspense></main>
      </div>
    </div>
  );
}
