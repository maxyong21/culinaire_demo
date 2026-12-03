"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, FileText, Ticket, Trophy } from "lucide-react";
import { cn } from "@/lib/format";

const ITEMS = [
  ["/account", LayoutDashboard, "Dashboard"],
  ["/account/participants", Users, "Team roster"],
  ["/competition", Trophy, "Register classes"],
  ["/rules", FileText, "Rule books"],
  ["/tickets", Ticket, "Visitor tickets"],
] as const;

export function AccountNav() {
  const path = usePathname();
  const active = (h: string) => (h === "/account" ? path === "/account" || path.startsWith("/account/orders") || path.startsWith("/account/entries") : path.startsWith(h));
  return (
    <nav className="mt-4 flex gap-1 overflow-x-auto border-b border-line pb-2 lg:flex-col lg:gap-0 lg:border-b-0 lg:border-l lg:pb-0" aria-label="Account">
      {ITEMS.map(([href, Icon, label]) => (
        <Link key={href} href={href} className={cn("flex items-center gap-3 whitespace-nowrap px-4 py-2.5 text-[12.5px] transition lg:-ml-px lg:border-l-2", active(href) ? "font-semibold text-ink lg:border-gold" : "text-ink-soft hover:text-ink lg:border-transparent")}>
          <Icon size={15} strokeWidth={1.6} className={active(href) ? "text-gold-deep" : "text-stone"} /> {label}
        </Link>
      ))}
    </nav>
  );
}
