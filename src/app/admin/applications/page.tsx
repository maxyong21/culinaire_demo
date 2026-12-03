"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Download, CheckCheck, Paperclip } from "lucide-react";
import { useApp } from "@/lib/demo/hooks";
import { byId, categoriesOf, sortBy } from "@/lib/demo/queries";
import { bulkApprove } from "@/lib/demo/actions";
import { exportEntries } from "@/lib/demo/export";
import { rm, fmtDate, cn } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { AdminTitle, Flash } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/Badge";
import { SelectAll } from "@/components/admin/SelectAll";

type SP = { status?: string; q?: string; cat?: string; pay?: string; msg?: string };

export default function ApplicationsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [msg, setMsg] = useState<string>();
  const sp: SP = Object.fromEntries([...params.entries()].filter(([, v]) => v));
  const { db, adminEd: e } = useApp();
  const categories = categoriesOf(db, e.id);
  const q = (sp.q ?? "").toLowerCase();
  const all = sortBy(db.orders.filter((o) => o.editionId === e.id), (o) => o.createdAt, -1).map((o) => {
    const entries = db.entries.filter((x) => x.orderId === o.id).map((x) => ({ ...x, class: byId(db.classes, x.classId)! }));
    return { ...o, organization: byId(db.organizations, o.organizationId)!, entries, payments: sortBy(db.payments.filter((p) => p.orderId === o.id), (p) => p.createdAt, -1).slice(0, 1) };
  });
  const orders = all.filter((o) =>
    (!sp.status || o.status === sp.status) && (!sp.pay || o.paymentMethod === sp.pay)
    && (!sp.cat || o.entries.some((x) => byId(db.categories, x.class.categoryId)?.code === sp.cat))
    && (!q || o.orderNo.toLowerCase().includes(q) || o.organization.name.toLowerCase().includes(q)
      || o.entries.some((x) => db.entryMembers.some((m) => m.entryId === x.id && byId(db.participants, m.participantId)?.fullName.toLowerCase().includes(q)))));
  const countOf = (s: string) => all.filter((o) => o.status === s).length;
  const qs = (patch: Partial<SP>) => "?" + new URLSearchParams(Object.entries({ ...sp, msg: undefined, ...patch }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div>
      <Flash msg={msg ?? sp.msg} />
      <AdminTitle
        title="Applications"
        sub={`CM${e.year} · ${orders.length} shown`}
        action={
          <div className="flex gap-2">
            <button onClick={() => exportEntries(db, e.id, { status: sp.status, cat: sp.cat }, "excel")} className="btn-outline btn-sm"><Download size={14} /> Excel</button>
            <button onClick={() => exportEntries(db, e.id, { status: sp.status, cat: sp.cat }, "csv")} className="btn-outline btn-sm"><Download size={14} /> CSV</button>
          </div>
        }
      />
      <div className="mb-4 flex flex-wrap gap-1 border-b border-line">
        <Link href={qs({ status: undefined })} className={cn("-mb-px px-3 py-2 text-sm", !sp.status ? "border-b-2 border-ink font-semibold" : "text-stone")}>All</Link>
        {Object.entries(ORDER_STATUS).map(([k, v]) => (
          <Link key={k} href={qs({ status: k })} className={cn("-mb-px px-3 py-2 text-sm", sp.status === k ? "border-b-2 border-ink font-semibold" : "text-stone hover:text-ink")}>{v.label.split(" ·")[0]} <span className="text-xs text-stone">{countOf(k)}</span></Link>
        ))}
      </div>
      <form key={params.toString()} onSubmit={(ev) => { ev.preventDefault(); const f = new FormData(ev.currentTarget); router.push("?" + new URLSearchParams([...f.entries()].filter(([, v]) => v).map(([k, v]) => [k, String(v)])).toString()); }} className="mb-4 flex flex-wrap gap-2">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={sp.q} placeholder="Search order no., hotel, competitor…" className="input max-w-xs" aria-label="Search" />
        <select name="cat" defaultValue={sp.cat ?? ""} className="input max-w-48" aria-label="Category"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.code}>{c.nameEn}</option>)}</select>
        <select name="pay" defaultValue={sp.pay ?? ""} className="input max-w-44" aria-label="Payment method"><option value="">All payment methods</option>{Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v.short}</option>)}</select>
        <button className="btn-dark btn-sm">Filter</button>
        {(sp.q || sp.cat || sp.pay) && <Link href={qs({ q: undefined, cat: undefined, pay: undefined })} className="self-center text-xs text-stone">Clear</Link>}
      </form>

      <form id="bulk" action={(fd) => { const r = bulkApprove(fd.getAll("ids").map(String)); setMsg(r.message); document.querySelectorAll<HTMLInputElement>("#bulk input[type=checkbox]").forEach((c) => (c.checked = false)); }}>
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-line bg-ivory text-left text-[10px] uppercase tracking-[0.16em] text-stone">
              <tr><th className="w-10 px-4 py-3"><SelectAll formId="bulk" /></th><th className="px-3 py-3">Order</th><th className="px-3 py-3">Organisation</th><th className="px-3 py-3">Classes</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">Payment</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-ivory">
                  <td className="px-4 py-3"><input type="checkbox" name="ids" value={o.id} aria-label={`Select ${o.orderNo}`} className="h-4 w-4 accent-ink" /></td>
                  <td className="px-3 py-3"><Link href={`/admin/application/?id=${o.id}`} className="font-mono text-xs font-semibold hover:text-gold-deep">{o.orderNo}</Link></td>
                  <td className="px-3 py-3">{o.organization.name}{!o.organization.isMember && <span className="ml-1 text-[10px] text-stone">(non-member)</span>}</td>
                  <td className="px-3 py-3"><div className="flex max-w-56 flex-wrap gap-1">{o.entries.map((x) => <span key={x.id} className={cn("rounded px-1.5 py-0.5 font-mono text-[10px]", x.status === "APPROVED" ? "bg-pandan/10 text-pandan" : x.status === "REJECTED" ? "bg-chilli/[0.06] text-chilli line-through" : "bg-cream")}>{x.class.code}</span>)}</div></td>
                  <td className="px-3 py-3 tabular-nums">{rm(o.total)}</td>
                  <td className="px-3 py-3"><span className="text-xs text-stone">{PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS]?.short}</span> {o.payments[0] && <StatusBadge kind="payment" status={o.payments[0].status} />}{o.payments[0]?.proofUrl && <Paperclip size={12} className="ml-1 inline text-gold-deep" aria-label="Proof attached" />}</td>
                  <td className="px-3 py-3"><StatusBadge kind="order" status={o.status} /></td>
                  <td className="px-3 py-3 text-xs text-stone">{fmtDate(o.createdAt)}</td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan={8} className="px-4 py-12 text-center text-stone">No applications match.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn-dark btn-sm"><CheckCheck size={14} /> Approve selected</button>
          <span className="text-xs text-stone">Only paid applications in review are approved; others are skipped.</span>
        </div>
      </form>
    </div>
  );
}
