"use client";
import { useApp } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { rm, fmtDateTime } from "@/lib/format";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";

export default function TicketsAdmin() {
  const { db, adminEd: e } = useApp();
  const orders = sortBy(db.ticketOrders.filter((o) => o.editionId === e.id), (o) => o.createdAt, -1).map((o) => ({ ...o, tickets: db.tickets.filter((t) => t.ticketOrderId === o.id) }));
  const paid = orders.filter((o) => o.status === "PAID");
  const all = paid.flatMap((o) => o.tickets);
  return (
    <div>
      <AdminTitle title="Visitor tickets" sub={`CM${e.year} · RM${e.ticketPriceGeneral / 100} general / RM${e.ticketPriceStudent / 100} student`} />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[["Tickets sold", all.length], ["General", all.filter((t) => t.type === "GENERAL").length], ["Student", all.filter((t) => t.type === "STUDENT").length], ["Revenue", rm(paid.reduce((a, o) => a + o.total, 0))]].map(([k, v]) => (
          <div key={k as string} className="border border-line bg-white p-6"><p className="caption">{k}</p><p className="numeral mt-2 whitespace-nowrap text-[2.2rem] leading-none">{v}</p></div>
        ))}
      </div>
      <Panel title="Orders">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm">
            <thead className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-stone"><tr><th className="px-5 py-2">Order</th><th className="px-3 py-2">Buyer</th><th className="px-3 py-2">Tickets</th><th className="px-3 py-2">Total</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Date</th></tr></thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-2 font-mono text-xs">{o.orderNo}</td>
                  <td className="px-3 py-2">{o.buyerName}<span className="block text-xs text-stone">{o.buyerEmail}{o.institution && ` · ${o.institution}`}</span></td>
                  <td className="px-3 py-2 text-xs">{o.tickets.filter((t) => t.type === "GENERAL").length} general · {o.tickets.filter((t) => t.type === "STUDENT").length} student</td>
                  <td className="px-3 py-2 tabular-nums">{rm(o.total)}</td>
                  <td className="px-3 py-2"><Badge tone={o.status === "PAID" ? "green" : o.status === "FAILED" ? "red" : "amber"}>{o.status}</Badge></td>
                  <td className="px-3 py-2 text-xs text-stone">{fmtDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <p className="mt-4 text-xs text-stone">Phase 2: QR check-in scanner at the venue entrance (camera-based, works offline).</p>
    </div>
  );
}
