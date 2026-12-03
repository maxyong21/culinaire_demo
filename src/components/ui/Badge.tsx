import { TONE_CLASSES, ORDER_STATUS, ENTRY_STATUS, PAYMENT_STATUS } from "@/lib/constants";
import { cn } from "@/lib/format";

export function Badge({ tone = "slate", children, className }: { tone?: string; children: React.ReactNode; className?: string }) {
  return <span className={cn("tag whitespace-nowrap", TONE_CLASSES[tone], className)}>{children}</span>;
}

type Kind = "order" | "entry" | "payment";
const MAPS = { order: ORDER_STATUS, entry: ENTRY_STATUS, payment: PAYMENT_STATUS } as Record<Kind, Record<string, { label: string; tone: string }>>;

export function StatusBadge({ kind, status }: { kind: Kind; status: string }) {
  const s = MAPS[kind][status] ?? { label: status, tone: "slate" };
  return (
    <Badge tone={s.tone}>
      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden />
      {s.label}
    </Badge>
  );
}

const MEDAL: Record<string, { ring: string; fill: string; text: string }> = {
  GOLD: { ring: "ring-[#c9a046]/60", fill: "bg-[#c9a046]", text: "text-[#6e5214]" },
  SILVER: { ring: "ring-[#9ea3a8]/60", fill: "bg-[#a9adb2]", text: "text-[#4a4e53]" },
  BRONZE: { ring: "ring-[#b07444]/55", fill: "bg-[#b07444]", text: "text-[#6b3e1c]" },
  DIPLOMA: { ring: "ring-line-strong", fill: "bg-line-strong", text: "text-stone" },
};

/** Medal tag: small medallion dot + small-caps label. */
export function AwardBadge({ award }: { award: string }) {
  const m = MEDAL[award] ?? MEDAL.DIPLOMA;
  return (
    <span className={cn("tag bg-white", m.ring, m.text)}>
      <span className={cn("mr-1.5 inline-block h-2 w-2 rounded-full", m.fill)} aria-hidden />
      {award[0] + award.slice(1).toLowerCase()}
    </span>
  );
}
