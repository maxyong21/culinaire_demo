import Link from "next/link";
import { LayoutDashboard, Users, FileDown, LogOut, Ticket } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logoutAction } from "@/app/actions/auth";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const s = await requireUser("/account");
  const org = s.orgId ? await db.organization.findUnique({ where: { id: s.orgId } }) : null;
  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[230px_1fr]">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="border-b border-sand pb-5">
          <p className="text-xs text-stone">Signed in as</p>
          <p className="font-semibold">{s.name}</p>
          {org && <p className="text-sm text-stone">{org.name}{org.isMember && <span className="ml-1.5 rounded bg-[#f6ecd6] px-1.5 py-0.5 text-[10px] font-semibold text-gold-deep">MEMBER</span>}</p>}
        </div>
        <nav className="mt-4 flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account">
          {[
            ["/account", LayoutDashboard, "Dashboard"],
            ["/account/participants", Users, "Team roster"],
            ["/rules", FileDown, "Rule books"],
            ["/tickets", Ticket, "Visitor tickets"],
          ].map(([href, Icon, label]) => {
            const I = Icon as typeof Users;
            return <Link key={href as string} href={href as string} className="flex items-center gap-2.5 whitespace-nowrap px-3 py-2 text-sm text-ink-soft hover:bg-white"><I size={16} className="text-gold-deep" /> {label as string}</Link>;
          })}
          <form action={logoutAction}><button className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-stone hover:bg-white"><LogOut size={16} /> Log out</button></form>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
