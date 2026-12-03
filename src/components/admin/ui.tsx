import { CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/format";

export function AdminTitle({ title, sub, action, eyebrow = "Secretariat" }: { title: string; sub?: string; action?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-8">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="title-1 mt-3">{title}</h1>
        {sub && <p className="mt-3 max-w-3xl text-sm text-stone">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ msg, err }: { msg?: string; err?: string }) {
  if (!msg && !err) return null;
  return (
    <div role="status" className={err ? "mb-8 flex items-center gap-3 border-l-2 border-chilli bg-chilli/[0.06] px-4 py-3 text-sm text-chilli" : "mb-8 flex items-center gap-3 border-l-2 border-pandan bg-pandan/10 px-4 py-3 text-sm text-pandan"}>
      {err ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />} {err ?? msg}
    </div>
  );
}

export function Panel({ title, children, action, className = "" }: { title?: string; children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-white", className)}>
      {title && (
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
          <h2 className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
