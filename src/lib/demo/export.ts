"use client";
// Client-side export of entries (replaces the old /api/admin/export route).
import { byId } from "./queries";
import type { DB } from "./types";

export function exportEntries(db: DB, editionId: string, opts: { status?: string; cat?: string }, format: "csv" | "excel") {
  const ed = byId(db.editions, editionId)!;
  const rows = db.entries
    .map((e) => {
      const o = byId(db.orders, e.orderId)!; const c = byId(db.classes, e.classId)!; const cat = byId(db.categories, c?.categoryId);
      const org = byId(db.organizations, o?.organizationId); const members = db.entryMembers.filter((m) => m.entryId === e.id).map((m) => byId(db.participants, m.participantId)!).filter(Boolean);
      const pay = db.payments.filter((p) => p.orderId === e.orderId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
      return { e, o, c, cat, org, members, pay };
    })
    .filter((r) => r.o && r.o.editionId === editionId && (!opts.status || r.o.status === opts.status) && (!opts.cat || r.cat?.code === opts.cat))
    .sort((a, b) => a.c.code.localeCompare(b.c.code) || String(a.e.entryNo).localeCompare(String(b.e.entryNo)))
    .map(({ e, o, c, cat, org, members, pay }) => [
      o.orderNo, o.status, e.entryNo ?? "", e.status, cat?.nameEn ?? "", c.code, c.nameEn, org?.name ?? "", org?.isMember ? "Yes" : "No",
      members.map((m) => m.fullName).join("; "), members.map((m) => m.icOrPassport).join("; "), (e.fee / 100).toFixed(2), o.paymentMethod, pay?.status ?? "", o.submittedAt?.slice(0, 10) ?? "",
    ]);
  const header = ["Order No", "Order Status", "Entry No", "Entry Status", "Category", "Class Code", "Class", "Organisation", "Member", "Competitors", "IC/Passport", "Fee (RM)", "Payment Method", "Payment Status", "Submitted"];
  const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
  const sep = format === "excel" ? "\t" : ",";
  const body = [header, ...rows].map((r) => r.map(format === "excel" ? (v) => String(v).replace(/\t|\n/g, " ") : esc).join(sep)).join("\r\n");
  const blob = new Blob(["\uFEFF" + body], { type: format === "excel" ? "application/vnd.ms-excel" : "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `CM${ed.year}-entries-${new Date().toISOString().slice(0, 10)}.${format === "excel" ? "xls" : "csv"}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return rows.length;
}
