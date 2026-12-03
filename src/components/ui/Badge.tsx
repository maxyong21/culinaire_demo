import { TONE_CLASSES, ORDER_STATUS, ENTRY_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import { cn } from "@/lib/format";

export function Badge({ tone = "slate", children, className }: { tone?: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", TONE_CLASSES[tone], className)}>
      {children}
    </span>
  );
}

type Kind = "order" | "entry" | "payment";
const MAPS = { order: ORDER_STATUS, entry: ENTRY_STATUS, payment: PAYMENT_STATUS } as Record<Kind, Record<string, { label: string; tone: string }>>;

export function StatusBadge({ kind, status }: { kind: Kind; status: string }) {
  const s = MAPS[kind][status] ?? { label: status, tone: "slate" };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}

export function AwardBadge({ award }: { award: string }) {
  const styles: Record<string, string> = {
    GOLD: "bg-gradient-to-br from-[#f3d98b] to-[#c9a046] text-[#4a3510]",
    SILVER: "bg-gradient-to-br from-[#f0f0f0] to-[#b9bcc0] text-[#33363a]",
    BRONZE: "bg-gradient-to-br from-[#ecc39c] to-[#b07444] text-[#3d220f]",
    DIPLOMA: "bg-cream text-stone ring-1 ring-sand",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", styles[award])}>{award[0] + award.slice(1).toLowerCase()}</span>;
}
