import { CheckCircle2, AlertTriangle } from "lucide-react";

export function AdminTitle({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-stone">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Flash({ msg, err }: { msg?: string; err?: string }) {
  if (!msg && !err) return null;
  return (
    <div role="status" className={err ? "mb-6 flex items-center gap-2 border-l-2 border-chilli bg-red-50 p-3 text-sm text-chilli" : "mb-6 flex items-center gap-2 border-l-2 border-pandan bg-emerald-50 p-3 text-sm text-pandan"}>
      {err ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />} {err ?? msg}
    </div>
  );
}

export function Panel({ title, children, action, className = "" }: { title?: string; children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-sm border border-sand bg-white ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-sand px-5 py-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
