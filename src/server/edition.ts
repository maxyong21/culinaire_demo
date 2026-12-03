import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import { SLOT_HOLD_MINUTES } from "@/lib/constants";

export const getActiveEdition = cache(async () => {
  const e = await db.edition.findFirst({ where: { status: "ACTIVE" }, orderBy: { year: "desc" } });
  return e ?? db.edition.findFirst({ orderBy: { year: "desc" } });
});

export type RegState = "OPEN" | "CLOSING" | "CLOSED" | "UPCOMING";

export function regState(e: { regOpensAt: Date; regClosesAt: Date; regOverride: string | null; status: string }, now = new Date()): RegState {
  if (e.status === "ARCHIVED") return "CLOSED";
  if (e.regOverride === "CLOSED") return "CLOSED";
  if (e.regOverride === "OPEN") return "OPEN";
  if (now < e.regOpensAt) return "UPCOMING";
  if (now > e.regClosesAt) return "CLOSED";
  const daysLeft = (e.regClosesAt.getTime() - now.getTime()) / 86400000;
  return daysLeft <= 14 ? "CLOSING" : "OPEN";
}

/** Entries that currently consume a slot: pending/approved, not cancelled, unpaid ones only within the hold window. */
export function slotConsumingWhere(orderExtra: Record<string, unknown> = {}) {
  const holdCutoff = new Date(Date.now() - SLOT_HOLD_MINUTES * 60000);
  return {
    status: { in: ["PENDING", "APPROVED"] },
    order: {
      ...orderExtra,
      status: { notIn: ["CANCELLED", "REJECTED"] },
      OR: [{ status: { not: "PENDING_PAYMENT" } }, { createdAt: { gte: holdCutoff } }],
    },
  };
}

export async function slotUsage(editionId: string): Promise<Record<string, number>> {
  const rows = await db.entry.findMany({
    where: { ...slotConsumingWhere(), class: { editionId } },
    select: { classId: true },
  });
  const map: Record<string, number> = {};
  for (const r of rows) map[r.classId] = (map[r.classId] ?? 0) + 1;
  return map;
}

/** Edition the admin is currently working on (switcher cookie), defaults to active. */
export async function getAdminEdition() {
  const c = await cookies();
  const id = c.get("cm_admin_edition")?.value;
  if (id) {
    const e = await db.edition.findUnique({ where: { id } });
    if (e) return e;
  }
  return (await getActiveEdition())!;
}
