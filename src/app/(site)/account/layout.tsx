"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { byId } from "@/lib/demo/queries";
import { logout } from "@/lib/demo/actions";
import { AccountNav } from "@/components/shop/AccountNav";
import { Guard } from "@/components/site/Guard";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <Guard><Shell>{children}</Shell></Guard>;
}

function Shell({ children }: { children: React.ReactNode }) {
  const { session, db } = useApp();
  const router = useRouter();
  const s = session!;
  const org = byId(db.organizations, s.orgId);
  return (
    <div className="container-x grid gap-10 py-12 lg:grid-cols-[260px_1fr] lg:gap-14 lg:py-16">
      <aside className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="tone-dark p-6">
          <p className="eyebrow-light">Competitor portal</p>
          <p className="mt-4 font-display text-xl leading-snug text-ivory">{org?.name ?? "Secretariat"}</p>
          <p className="mt-1 text-xs text-ivory/55">{s.name}</p>
          {org?.isMember && <span className="mt-4 inline-block border border-gold/50 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-gold-light">Association member</span>}
        </div>
        <AccountNav />
        <button onClick={() => { logout(); router.push("/"); }} className="mt-2 flex w-full items-center gap-3 px-4 py-2.5 text-[12.5px] text-stone transition hover:text-ink"><LogOut size={15} strokeWidth={1.6} /> Log out</button>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
