"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ClipboardList, Layers, CalendarRange, Trophy, Gavel, Users, CalendarClock, Handshake, Newspaper, Ticket, Mail, Settings } from "lucide-react";
import { cn } from "@/lib/format";
import type { LucideIcon } from "lucide-react";

type Item = readonly [string, LucideIcon, string];

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Operations", items: [["/admin", LayoutDashboard, "Dashboard"], ["/admin/applications", ClipboardList, "Applications"], ["/admin/results", Trophy, "Results"], ["/admin/tickets", Ticket, "Visitor tickets"]] },
  { title: "Edition content", items: [["/admin/classes", Layers, "Categories & classes"], ["/admin/judges", Gavel, "Judges"], ["/admin/committee", Users, "Committee"], ["/admin/schedule", CalendarClock, "Schedule"], ["/admin/sponsors", Handshake, "Sponsors"], ["/admin/news", Newspaper, "News"]] },
  { title: "System", items: [["/admin/editions", CalendarRange, "Editions"], ["/admin/mailbox", Mail, "Mailbox"], ["/admin/settings", Settings, "Settings"]] },
];

export function AdminNav({ pending, mobile }: { pending: number; mobile?: boolean }) {
  const path = usePathname();
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path.startsWith(h));
  if (mobile)
    return (
      <nav className="flex gap-1 overflow-x-auto py-2" aria-label="Admin">
        {GROUPS.flatMap((g) => g.items).map(([href, , label]) => (
          <Link key={href} href={href} className={cn("whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]", active(href) ? "bg-ink text-ivory" : "text-stone")}>{label}</Link>
        ))}
      </nav>
    );
  return (
    <nav className="flex-1 space-y-7 overflow-y-auto px-3 pt-3" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="px-3 pb-2 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-ivory/35">{g.title}</p>
          {g.items.map(([href, Icon, label]) => (
            <Link key={href} href={href} className={cn("relative flex items-center gap-3 px-3 py-2 text-[13px] transition", active(href) ? "bg-white/[0.06] text-ivory before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-gold" : "hover:bg-white/[0.04] hover:text-ivory")}>
              <Icon size={15} strokeWidth={1.6} className={active(href) ? "text-gold-light" : "text-ivory/45"} />
              <span className="flex-1">{label}</span>
              {href === "/admin/applications" && pending > 0 && <span className="min-w-5 rounded-full bg-chilli px-1.5 text-center text-[10px] font-bold text-white">{pending}</span>}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
