import "server-only";
import { db } from "@/lib/db";
import { slotConsumingWhere } from "./edition";

export async function getCart(userId: string) {
  return db.cart.findUnique({
    where: { userId },
    include: { items: { include: { class: { include: { category: true } } }, orderBy: { class: { code: "asc" } } } },
  });
}

export async function cartCount(userId: string) {
  const agg = await db.cartItem.aggregate({ where: { cart: { userId } }, _sum: { quantity: true } });
  return agg._sum.quantity ?? 0;
}

/** Count entries an organisation already holds in a class (excluding rejected/withdrawn/cancelled). */
export async function orgEntriesInClass(orgId: string, classId: string) {
  return db.entry.count({ where: { classId, ...slotConsumingWhere({ organizationId: orgId }) } });
}

export async function nextOrderNo(prefix: string) {
  const n = await db.order.count();
  let candidate = `${prefix}-${String(200 + n + 1).padStart(6, "0")}`;
  while (await db.order.findUnique({ where: { orderNo: candidate } })) candidate = `${prefix}-${String(Math.floor(Math.random() * 900000) + 100000)}`;
  return candidate;
}

/** Recompute the order status from its entries after admin decisions. */
export async function recomputeOrderStatus(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { entries: true } });
  if (!order || order.status === "PENDING_PAYMENT" || order.status === "CANCELLED") return order?.status;
  const active = order.entries.filter((e) => e.status !== "WITHDRAWN");
  const approved = active.filter((e) => e.status === "APPROVED").length;
  const rejected = active.filter((e) => e.status === "REJECTED").length;
  const pending = active.length - approved - rejected;
  const status = pending > 0 ? "SUBMITTED" : approved === active.length ? "APPROVED" : rejected === active.length ? "REJECTED" : "PARTIALLY_APPROVED";
  await db.order.update({ where: { id: orderId }, data: { status, reviewedAt: pending === 0 ? new Date() : order.reviewedAt } });
  return status;
}
