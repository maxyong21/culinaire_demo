"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { fmtDateTime, cn } from "@/lib/format";
import { AdminTitle, Panel } from "@/components/admin/ui";

export default function Mailbox() {
  const id = useSearchParams().get("id");
  const { db } = useApp();
  const mails = sortBy(db.emailLog, (m) => m.createdAt, -1).slice(0, 100);
  const sel = mails.find((m) => m.id === id) ?? mails[0];
  return (
    <div>
      <AdminTitle title="Mailbox (mock)" sub="Every email the system would send is captured here instead of being delivered. Swap in a real provider (e.g. Resend/SES) in production." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <Panel title={`Outbox (${mails.length})`}>
          <ul className="max-h-[72vh] divide-y divide-line overflow-y-auto">
            {mails.map((m) => (
              <li key={m.id}>
                <Link href={`?id=${m.id}`} className={cn("block px-4 py-3 text-sm", sel?.id === m.id ? "bg-cream" : "hover:bg-ivory")}>
                  <p className="truncate font-medium">{m.subject}</p>
                  <p className="truncate text-xs text-stone">To: {m.to}</p>
                  <p className="text-[11px] text-stone">{fmtDateTime(m.createdAt)} · <span className="font-mono">{m.template}</span></p>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        {sel ? (
          <Panel title={sel.subject}>
            <p className="border-b border-line px-5 py-2 text-xs text-stone">To: {sel.to} · {fmtDateTime(sel.createdAt)}</p>
            <iframe title="Email preview" srcDoc={sel.html} sandbox="" className="h-[65vh] w-full bg-white" />
          </Panel>
        ) : <p className="text-stone">No emails yet.</p>}
      </div>
    </div>
  );
}
