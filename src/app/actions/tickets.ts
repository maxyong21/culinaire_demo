"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getActiveEdition } from "@/server/edition";
import { sendMail } from "@/server/mail";
import { rm } from "@/lib/format";

const Schema = z.object({
  general: z.coerce.number().int().min(0).max(20),
  student: z.coerce.number().int().min(0).max(20),
  buyerName: z.string().min(2, "Name required"),
  buyerEmail: z.string().email("Valid email required"),
  institution: z.string().optional(),
  method: z.enum(["FPX", "CARD", "EWALLET"]),
});

export async function createTicketOrderAction(input: unknown): Promise<{ error?: string; redirectTo?: string }> {
  const p = Schema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const d = p.data;
  if (d.general + d.student === 0) return { error: "Choose at least one ticket." };
  if (d.student > 0 && !d.institution) return { error: "Student tickets need an institution name (student ID checked at entrance)." };
  const e = await getActiveEdition();
  if (!e) return { error: "No active edition" };
  const orderNo = `TK${String(e.year).slice(2)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  await db.ticketOrder.create({
    data: {
      orderNo, editionId: e.id, buyerName: d.buyerName, buyerEmail: d.buyerEmail, institution: d.institution || null, method: d.method,
      total: d.general * e.ticketPriceGeneral + d.student * e.ticketPriceStudent,
      tickets: { create: [...Array(d.general).fill("GENERAL"), ...Array(d.student).fill("STUDENT")].map((type) => ({ type })) },
    },
  });
  return { redirectTo: `/tickets/pay/${orderNo}` };
}

export async function payTicketAction(orderNo: string, outcome: "success" | "failure" | "timeout", channel: string): Promise<{ error?: string; redirectTo?: string }> {
  const o = await db.ticketOrder.findUnique({ where: { orderNo }, include: { tickets: true, edition: true } });
  if (!o) return { error: "Order not found" };
  if (o.status === "PAID") return { redirectTo: `/tickets/${orderNo}` };
  if (outcome !== "success") {
    await db.ticketOrder.update({ where: { id: o.id }, data: { status: "FAILED" } });
    return { error: outcome === "timeout" ? "The bank session timed out (simulated). Please try again." : "Payment declined (simulated). Please try again or use another method." };
  }
  await db.ticketOrder.update({ where: { id: o.id }, data: { status: "PAID", method: o.method } });
  await sendMail(o.buyerEmail, `Your tickets · ${o.edition.name}`, `<p>Hi ${o.buyerName},</p><p>Thanks for your purchase of ${o.tickets.length} ticket(s) (${rm(o.total)}) via ${channel}. Show the QR codes at the entrance.</p><p>Order: <b>${o.orderNo}</b></p>`, "ticket_purchase");
  return { redirectTo: `/tickets/${orderNo}` };
}
