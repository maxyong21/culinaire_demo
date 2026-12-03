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
          <Link key={href} href={href} className={cn("whitespace-nowrap rounded px-3 py-1.5 text-xs", active(href) ? "bg-ink text-white" : "text-stone")}>{label}</Link>
        ))}
      </nav>
    );
  return (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3" aria-label="Admin">
      {GROUPS.map((g) => (
        <div key={g.title}>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">{g.title}</p>
          {g.items.map(([href, Icon, label]) => (
            <Link key={href} href={href} className={cn("flex items-center gap-3 rounded px-3 py-2 text-sm transition", active(href) ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white")}>
              <Icon size={16} className={active(href) ? "text-gold-light" : "text-white/50"} />
              <span className="flex-1">{label}</span>
              {href === "/admin/applications" && pending > 0 && <span className="rounded-full bg-chilli px-1.5 text-[10px] font-bold text-white">{pending}</span>}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
