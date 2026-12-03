"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ClipboardCheck, Clock, Wallet, Ticket, Users } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, categoriesOf, classesOf, regState, slotUsage, sortBy } from "@/lib/demo/queries";
import { rm, fmtDateTime } from "@/lib/format";
import { ORDER_STATUS } from "@/lib/constants";
import { AdminTitle, Flash, Panel } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/Badge";

export default function AdminDashboard() {
  const msg = useSearchParams().get("msg") ?? undefined;
  const { db, adminEd: e } = useApp();
  const orders = sortBy(db.orders.filter((o) => o.editionId === e.id), (o) => o.createdAt, -1).map((o) => ({ ...o, organization: byId(db.organizations, o.organizationId)!, entries: db.entries.filter((x) => x.orderId === o.id) }));
  const categories = categoriesOf(db, e.id).map((c) => ({ ...c, classes: classesOf(db, c.id) }));
  const usage = slotUsage(db, e.id);
  const tickets = db.ticketOrders.filter((t) => t.editionId === e.id && t.status === "PAID").map((t) => ({ ...t, _count: { tickets: db.tickets.filter((x) => x.ticketOrderId === t.id).length } }));
  const logs = sortBy(db.auditLog, (l) => l.createdAt, -1).slice(0, 8);
  const proofQueue = db.payments.filter((p) => p.status === "AWAITING_VERIFICATION" && p.proofUrl && byId(db.orders, p.orderId)?.editionId === e.id).length;
  const live = orders.filter((o) => o.status !== "CANCELLED");
  const entries = live.flatMap((o) => o.entries);
  const revenue = live.filter((o) => ["SUBMITTED", "APPROVED", "PARTIALLY_APPROVED"].includes(o.status)).reduce((a, o) => a + o.total, 0);
  const ticketRev = tickets.reduce((a, t) => a + t.total, 0);
  const byStatus = Object.keys(ORDER_STATUS).map((k) => [k, orders.filter((o) => o.status === k).length] as const);
  const st = regState(e);
  const hotels = new Set(live.map((o) => o.organizationId)).size;

  const kpis = [
    [ClipboardCheck, "Entries", entries.length, `${entries.filter((x) => x.status === "APPROVED").length} approved`],
    [Clock, "Awaiting review", orders.filter((o) => o.status === "SUBMITTED").length, `${proofQueue} payment proof(s) to verify`],
    [Wallet, "Entry fees", rm(revenue), "submitted & approved"],
    [Users, "Organisations", hotels, "hotels & institutions"],
    [Ticket, "Visitor tickets", tickets.reduce((a, t) => a + t._count.tickets, 0), rm(ticketRev)],
  ] as const;

  return (
    <div>
      <Flash msg={msg} />
      <AdminTitle title={`CM${e.year} overview`} sub={`Registration: ${st.toLowerCase()} · ${e.venueName}`} action={<Link href="/admin/applications?status=SUBMITTED" className="btn-dark">Review queue <ArrowRight size={16} /></Link>} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map(([Icon, label, value, sub]) => (
          <div key={label} className="border border-line bg-white p-6">
            <div className="flex items-center justify-between"><p className="caption">{label}</p><Icon size={15} strokeWidth={1.6} className="text-gold" /></div>
            <p className="numeral mt-4 whitespace-nowrap text-[2.4rem] leading-none">{value}</p>
            <p className="mt-2 text-xs text-stone">{sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Slot fill by class" action={<Link href="/admin/classes" className="btn-link text-gold-deep!">Manage →</Link>}>
          <div className="grid gap-x-10 gap-y-7 p-6 md:grid-cols-2">
            {categories.map((c) => (
              <div key={c.id}>
                <p className="caption mb-3">{c.nameEn}</p>
                <ul className="space-y-1.5">
                  {c.classes.map((k) => {
                    const u = usage[k.id] ?? 0;
                    const pct = Math.min(100, Math.round((u / k.slotLimit) * 100));
                    return (
                      <li key={k.id} className="grid grid-cols-[52px_1fr_44px] items-center gap-2 text-xs">
                        <span className="font-mono text-stone">{k.code}</span>
                        <span className="h-[3px] overflow-hidden bg-line"><span className={`block h-full ${pct >= 100 ? "bg-stone" : pct >= 85 ? "bg-chilli" : "bg-pandan"}`} style={{ width: `${pct}%` }} /></span>
                        <span className="text-right tabular-nums">{u}/{k.slotLimit}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Applications by status">
            <ul className="divide-y divide-line">
              {byStatus.map(([k, n]) => (
                <li key={k}><Link href={`/admin/applications?status=${k}`} className="flex items-center justify-between px-5 py-2.5 text-sm hover:bg-ivory"><StatusBadge kind="order" status={k} /><span className="font-semibold tabular-nums">{n}</span></Link></li>
              ))}
            </ul>
          </Panel>
          <Panel title="Recent activity">
            <ul className="divide-y divide-line text-xs">
              {logs.map((l) => (
                <li key={l.id} className="px-5 py-2.5"><span className="font-semibold">{l.action.replaceAll("_", " ").toLowerCase()}</span> · {l.entity} <span className="text-stone">{l.detail}</span><span className="block text-stone">{fmtDateTime(l.createdAt)} · {l.actor}</span></li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <Panel title="Latest applications" className="mt-6" action={<Link href="/admin/applications" className="btn-link text-gold-deep!">All →</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <tbody className="divide-y divide-line">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id} className="hover:bg-ivory">
                  <td className="px-5 py-3 font-mono text-xs"><Link href={`/admin/application/?id=${o.id}`} className="font-semibold hover:text-gold-deep">{o.orderNo}</Link></td>
                  <td className="px-5 py-3">{o.organization.name}</td>
                  <td className="px-5 py-3 text-stone">{o.entries.length} entries</td>
                  <td className="px-5 py-3 tabular-nums">{rm(o.total)}</td>
                  <td className="px-5 py-3"><StatusBadge kind="order" status={o.status} /></td>
                  <td className="px-5 py-3 text-xs text-stone">{fmtDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
