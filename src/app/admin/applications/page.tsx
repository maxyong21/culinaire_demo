import Link from "next/link";
import { Download, CheckCheck, Paperclip } from "lucide-react";
import { db } from "@/lib/db";
import { getAdminEdition } from "@/server/edition";
import { rm, fmtDate, cn } from "@/lib/format";
import { ORDER_STATUS, PAYMENT_METHODS } from "@/lib/constants";
import { bulkApproveAction } from "@/app/actions/admin";
import { AdminTitle, Flash } from "@/components/admin/ui";
import { StatusBadge } from "@/components/ui/Badge";
import { SelectAll } from "@/components/admin/SelectAll";

export const metadata = { title: "Applications" };

type SP = { status?: string; q?: string; cat?: string; pay?: string; msg?: string };

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const e = await getAdminEdition();
  const categories = await db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" } });
  const orders = await db.order.findMany({
    where: {
      editionId: e.id,
      ...(sp.status ? { status: sp.status } : {}),
      ...(sp.pay ? { paymentMethod: sp.pay } : {}),
      ...(sp.q ? { OR: [{ orderNo: { contains: sp.q } }, { organization: { name: { contains: sp.q } } }, { entries: { some: { members: { some: { participant: { fullName: { contains: sp.q } } } } } } }] } : {}),
      ...(sp.cat ? { entries: { some: { class: { category: { code: sp.cat } } } } } : {}),
    },
    include: { organization: true, entries: { include: { class: true } }, payments: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });
  const counts = await db.order.groupBy({ by: ["status"], where: { editionId: e.id }, _count: true });
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const qs = (patch: Partial<SP>) => "?" + new URLSearchParams(Object.entries({ ...sp, msg: undefined, ...patch }).filter(([, v]) => v) as [string, string][]).toString();
  const exportQs = new URLSearchParams(Object.entries({ status: sp.status, cat: sp.cat, edition: e.id }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div>
      <Flash msg={sp.msg} />
      <AdminTitle
        title="Applications"
        sub={`CM${e.year} · ${orders.length} shown`}
        action={
          <div className="flex gap-2">
            <a href={`/api/admin/export?format=xlsx&${exportQs}`} className="btn-outline btn-sm"><Download size={14} /> Excel</a>
            <a href={`/api/admin/export?format=csv&${exportQs}`} className="btn-outline btn-sm"><Download size={14} /> CSV</a>
          </div>
        }
      />
      <div className="mb-4 flex flex-wrap gap-1 border-b border-line">
        <Link href={qs({ status: undefined })} className={cn("-mb-px px-3 py-2 text-sm", !sp.status ? "border-b-2 border-ink font-semibold" : "text-stone")}>All</Link>
        {Object.entries(ORDER_STATUS).map(([k, v]) => (
          <Link key={k} href={qs({ status: k })} className={cn("-mb-px px-3 py-2 text-sm", sp.status === k ? "border-b-2 border-ink font-semibold" : "text-stone hover:text-ink")}>{v.label.split(" ·")[0]} <span className="text-xs text-stone">{countOf(k)}</span></Link>
        ))}
      </div>
      <form className="mb-4 flex flex-wrap gap-2">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <input name="q" defaultValue={sp.q} placeholder="Search order no., hotel, competitor…" className="input max-w-xs" aria-label="Search" />
        <select name="cat" defaultValue={sp.cat ?? ""} className="input max-w-48" aria-label="Category"><option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.code}>{c.nameEn}</option>)}</select>
        <select name="pay" defaultValue={sp.pay ?? ""} className="input max-w-44" aria-label="Payment method"><option value="">All payment methods</option>{Object.entries(PAYMENT_METHODS).map(([k, v]) => <option key={k} value={k}>{v.short}</option>)}</select>
        <button className="btn-dark btn-sm">Filter</button>
        {(sp.q || sp.cat || sp.pay) && <Link href={qs({ q: undefined, cat: undefined, pay: undefined })} className="self-center text-xs text-stone">Clear</Link>}
      </form>

      <form id="bulk" action={bulkApproveAction}>
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-line bg-ivory text-left text-[10px] uppercase tracking-[0.16em] text-stone">
              <tr><th className="w-10 px-4 py-3"><SelectAll formId="bulk" /></th><th className="px-3 py-3">Order</th><th className="px-3 py-3">Organisation</th><th className="px-3 py-3">Classes</th><th className="px-3 py-3">Total</th><th className="px-3 py-3">Payment</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Date</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-ivory">
                  <td className="px-4 py-3"><input type="checkbox" name="ids" value={o.id} aria-label={`Select ${o.orderNo}`} className="h-4 w-4 accent-ink" /></td>
                  <td className="px-3 py-3"><Link href={`/admin/applications/${o.id}`} className="font-mono text-xs font-semibold hover:text-gold-deep">{o.orderNo}</Link></td>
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
