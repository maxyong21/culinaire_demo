import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const url = new URL(req.url);
  const format = url.searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const editionId = url.searchParams.get("edition") ?? undefined;
  const status = url.searchParams.get("status") ?? undefined;
  const cat = url.searchParams.get("cat") ?? undefined;
  const edition = editionId ? await db.edition.findUnique({ where: { id: editionId } }) : await db.edition.findFirst({ where: { status: "ACTIVE" } });
  if (!edition) return new Response("No edition", { status: 404 });

  const entries = await db.entry.findMany({
    where: { order: { editionId: edition.id, ...(status ? { status } : {}) }, ...(cat ? { class: { category: { code: cat } } } : {}) },
    include: { class: { include: { category: true } }, order: { include: { organization: true, payments: { orderBy: { createdAt: "desc" }, take: 1 } } }, members: { include: { participant: true } } },
    orderBy: [{ class: { code: "asc" } }, { entryNo: "asc" }],
  });
  const header = ["Order No", "Order Status", "Entry No", "Entry Status", "Category", "Class Code", "Class", "Organisation", "Member", "Competitors", "IC/Passport", "Fee (RM)", "Payment Method", "Payment Status", "Submitted"];
  const rows = entries.map((e) => [
    e.order.orderNo, e.order.status, e.entryNo ?? "", e.status, e.class.category.nameEn, e.class.code, e.class.nameEn, e.order.organization.name,
    e.order.organization.isMember ? "Yes" : "No", e.members.map((m) => m.participant.fullName).join("; "), e.members.map((m) => m.participant.icOrPassport).join("; "),
    (e.fee / 100).toFixed(2), e.order.paymentMethod, e.order.payments[0]?.status ?? "", e.order.submittedAt?.toISOString().slice(0, 10) ?? "",
  ]);
  const name = `CM${edition.year}-entries-${new Date().toISOString().slice(0, 10)}`;

  if (format === "csv") {
    const esc = (v: unknown) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = "﻿" + [header, ...rows].map((r) => r.map(esc).join(",")).join("\r\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` } });
  }
  const wb = new ExcelJS.Workbook();
  wb.creator = "Culinaire Malaysia Admin";
  const ws = wb.addWorksheet("Entries", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.addRow(header);
  rows.forEach((r) => ws.addRow(r));
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16130F" } };
  ws.columns.forEach((c, i) => (c.width = [14, 18, 12, 12, 18, 10, 30, 32, 8, 40, 30, 10, 12, 20, 12][i] ?? 14));
  ws.autoFilter = { from: "A1", to: `O${rows.length + 1}` };
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${name}.xlsx"` } });
}
