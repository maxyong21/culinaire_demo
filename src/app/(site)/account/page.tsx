import Link from "next/link";
import { redirect } from "next/navigation";
import { QrCode, ArrowRight, AlertCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getActiveEdition } from "@/server/edition";
import { rm, fmtDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/Badge";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const s = await requireUser("/account");
  if (s.role === "ADMIN") redirect("/admin");
  const e = await getActiveEdition();
  const orders = await db.order.findMany({
    where: { userId: s.uid },
    orderBy: { createdAt: "desc" },
    include: { entries: { include: { class: true, members: { include: { participant: true } } } }, payments: { orderBy: { createdAt: "desc" }, take: 1 }, edition: true },
  });
  const entries = orders.filter((o) => o.status !== "CANCELLED").flatMap((o) => o.entries.map((en) => ({ ...en, order: o })));
  const stats = {
    total: entries.length,
    approved: entries.filter((x) => x.status === "APPROVED").length,
    pending: entries.filter((x) => x.status === "PENDING").length,
    spend: orders.filter((o) => ["SUBMITTED", "APPROVED", "PARTIALLY_APPROVED"].includes(o.status)).reduce((a, o) => a + o.total, 0),
  };
  const actions = orders.filter((o) => (o.status === "PENDING_PAYMENT") || (o.paymentMethod === "INVOICE" && o.payments[0]?.status === "AWAITING_VERIFICATION" && !o.payments[0]?.proofUrl));

  const passLink = (id: string) => <Link href={`/account/entries/${id}`} className="btn-link text-gold-deep!"><QrCode size={13} /> Pass</Link>;
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8">
        <div>
          <p className="eyebrow">CM{e?.year} · Competitor portal</p>
          <h1 className="title-1 mt-4">Dashboard</h1>
        </div>
        <Link href="/competition" className="btn-primary btn-sm">+ Register more classes</Link>
      </div>

      <div className="grid grid-cols-2 gap-x-4 border-b border-line md:grid-cols-4 md:gap-x-0 md:divide-x md:divide-line">
        {[["Entries", stats.total], ["Approved", stats.approved], ["In review", stats.pending], ["Fees", rm(stats.spend)]].map(([k, v]) => (
          <div key={k as string} className="py-7 md:px-7 md:first:pl-0"><p className="caption">{k}</p><p className="numeral mt-2 whitespace-nowrap text-[1.85rem] leading-none sm:text-[2.4rem]">{v}</p></div>
        ))}
      </div>

      {actions.length > 0 && (
        <div className="mt-8 space-y-2">
          {actions.map((o) => (
            <Link key={o.id} href={o.status === "PENDING_PAYMENT" ? `/checkout/pay/${o.orderNo}` : `/account/orders/${o.orderNo}`} className="flex items-center gap-4 border-l-2 border-chilli bg-chilli/[0.05] px-5 py-4 text-sm transition hover:bg-chilli/10">
              <AlertCircle size={17} strokeWidth={1.6} className="shrink-0 text-chilli" />
              <span className="flex-1"><b className="font-mono">{o.orderNo}</b> — {o.status === "PENDING_PAYMENT" ? "payment not completed" : "upload your proof of payment"}</span>
              <ArrowRight size={15} />
            </Link>
          ))}
        </div>
      )}

      <section className="mt-14">
        <h2 className="title-2 mb-6">My entries</h2>
        {entries.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-white p-12 text-center text-stone">No entries yet. <Link href="/competition" className="font-semibold text-gold-deep">Browse classes →</Link></div>
        ) : (
          <>
            <div className="hidden border-t border-line md:block">
              <div className="grid grid-cols-[1.3fr_1.2fr_110px_170px_70px] gap-4 border-b border-line py-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-stone">
                <span>Class</span><span>Competitor(s)</span><span>Entry no.</span><span>Status</span><span />
              </div>
              {entries.map((en) => (
                <div key={en.id} className="grid grid-cols-[1.3fr_1.2fr_110px_170px_70px] items-center gap-4 border-b border-line/70 py-4 text-sm">
                  <span><span className="mr-2 font-mono text-[11px] text-gold-deep">{en.class.code}</span>{en.class.nameEn}</span>
                  <span className="text-stone">{en.members.map((m) => m.participant.fullName).join(", ")}</span>
                  <span className="font-mono text-xs">{en.entryNo ?? "—"}</span>
                  <span>{en.order.status === "PENDING_PAYMENT" ? <StatusBadge kind="order" status="PENDING_PAYMENT" /> : <StatusBadge kind="entry" status={en.status} />}</span>
                  <span className="text-right">{en.status === "APPROVED" && passLink(en.id)}</span>
                </div>
              ))}
            </div>
            <ul className="space-y-3 md:hidden">
              {entries.map((en) => (
                <li key={en.id} className="border border-line bg-white p-5">
                  <div className="flex items-center justify-between gap-3"><span className="code-tag">{en.class.code}</span>{en.order.status === "PENDING_PAYMENT" ? <StatusBadge kind="order" status="PENDING_PAYMENT" /> : <StatusBadge kind="entry" status={en.status} />}</div>
                  <p className="mt-3 font-medium">{en.class.nameEn}</p>
                  <p className="text-sm text-stone">{en.members.map((m) => m.participant.fullName).join(", ")}</p>
                  <div className="mt-3 flex items-center justify-between"><span className="font-mono text-xs">{en.entryNo ?? "—"}</span>{en.status === "APPROVED" && passLink(en.id)}</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-14">
        <h2 className="title-2 mb-6">Orders</h2>
        <div className="border-t border-line">
          {orders.length === 0 && <p className="py-6 text-sm text-stone">No orders yet.</p>}
          {orders.map((o) => (
            <Link key={o.id} href={`/account/orders/${o.orderNo}`} className="group flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-5 text-sm transition hover:bg-white">
              <span className="font-mono font-semibold group-hover:text-gold-deep">{o.orderNo}</span>
              <span className="text-stone">{fmtDate(o.createdAt)} · {o.entries.length} entries</span>
              <span className="numeral ml-auto whitespace-nowrap text-lg">{rm(o.total)}</span>
              <StatusBadge kind="order" status={o.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
