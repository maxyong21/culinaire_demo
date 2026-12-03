// Pure read helpers over the hardcoded demo data (replace the former Prisma queries).
import { SLOT_HOLD_MINUTES } from "@/lib/constants";
import type { DB, Edition, Entry, Order } from "./types";

export const byId = <T extends { id: string }>(arr: T[], id: string | null | undefined) => arr.find((x) => x.id === id);
export const sortBy = <T,>(arr: T[], key: (x: T) => number | string, dir: 1 | -1 = 1) => [...arr].sort((a, b) => (key(a) > key(b) ? dir : key(a) < key(b) ? -dir : 0));
const t = (d: string | Date) => new Date(d).getTime();

export function activeEdition(db: DB): Edition {
  return db.editions.filter((e) => e.status === "ACTIVE").sort((a, b) => b.year - a.year)[0] ?? sortBy(db.editions, (e) => e.year, -1)[0];
}
export function adminEdition(db: DB, adminEditionId: string | null): Edition {
  return byId(db.editions, adminEditionId) ?? activeEdition(db);
}

export type RegState = "OPEN" | "CLOSING" | "CLOSED" | "UPCOMING";
export function regState(e: Edition, now = Date.now()): RegState {
  if (e.status === "ARCHIVED") return "CLOSED";
  if (e.regOverride === "CLOSED") return "CLOSED";
  if (e.regOverride === "OPEN") return "OPEN";
  if (now < t(e.regOpensAt)) return "UPCOMING";
  if (now > t(e.regClosesAt)) return "CLOSED";
  return (t(e.regClosesAt) - now) / 86400000 <= 14 ? "CLOSING" : "OPEN";
}

/** Entry consumes a slot: pending/approved, order not cancelled/rejected, unpaid only within the hold window. */
export function consumesSlot(db: DB, e: Entry, orgId?: string) {
  if (!["PENDING", "APPROVED"].includes(e.status)) return false;
  const o = byId(db.orders, e.orderId);
  if (!o || ["CANCELLED", "REJECTED"].includes(o.status)) return false;
  if (orgId && o.organizationId !== orgId) return false;
  if (o.status === "PENDING_PAYMENT" && Date.now() - t(o.createdAt) > SLOT_HOLD_MINUTES * 60000) return false;
  return true;
}
export function slotUsage(db: DB, editionId: string): Record<string, number> {
  const classIds = new Set(db.classes.filter((c) => c.editionId === editionId).map((c) => c.id));
  const map: Record<string, number> = {};
  for (const e of db.entries) if (classIds.has(e.classId) && consumesSlot(db, e)) map[e.classId] = (map[e.classId] ?? 0) + 1;
  return map;
}
export const orgEntriesInClass = (db: DB, orgId: string, classId: string) => db.entries.filter((e) => e.classId === classId && consumesSlot(db, e, orgId)).length;

export const categoriesOf = (db: DB, editionId: string) => sortBy(db.categories.filter((c) => c.editionId === editionId), (c) => c.sortOrder);
export const classesOf = (db: DB, categoryId: string) => sortBy(db.classes.filter((c) => c.categoryId === categoryId), (c) => c.sortOrder);
export const editionClasses = (db: DB, editionId: string) => sortBy(db.classes.filter((c) => c.editionId === editionId), (c) => c.code);

export function judgesOf(db: DB, editionId: string) {
  return sortBy(db.editionJudges.filter((j) => j.editionId === editionId), (j) => j.sortOrder).map((ej) => ({ ...ej, judge: byId(db.judges, ej.judgeId)! })).filter((x) => x.judge);
}
export function sponsorsOf(db: DB, editionId: string, tiers?: string[]) {
  return sortBy(db.editionSponsors.filter((s) => s.editionId === editionId && (!tiers || tiers.includes(s.tier))), (s) => s.sortOrder).map((es) => ({ ...es, sponsor: byId(db.sponsors, es.sponsorId)! })).filter((x) => x.sponsor);
}
export function publishedNews(db: DB) {
  return [...db.news.filter((n) => n.publishedAt)].sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || t(b.publishedAt!) - t(a.publishedAt!));
}
export const editionYear = (db: DB, id: string | null) => byId(db.editions, id)?.year;

export function cartOf(db: DB, userId: string) {
  return db.carts.find((c) => c.userId === userId);
}
export function cartCount(db: DB, userId?: string | null) {
  if (!userId) return 0;
  return cartOf(db, userId)?.items.reduce((a, i) => a + i.quantity, 0) ?? 0;
}

/** Order with related entries/members/payments (newest payment first). */
export function orderFull(db: DB, o: Order) {
  const entries = db.entries.filter((e) => e.orderId === o.id).map((e) => ({
    ...e,
    class: byId(db.classes, e.classId)!,
    members: db.entryMembers.filter((m) => m.entryId === e.id).map((m) => ({ ...m, participant: byId(db.participants, m.participantId)! })).filter((m) => m.participant),
  }));
  const payments = sortBy(db.payments.filter((p) => p.orderId === o.id), (p) => p.createdAt, -1);
  return { ...o, entries, payments, organization: byId(db.organizations, o.organizationId)!, edition: byId(db.editions, o.editionId)!, user: byId(db.users, o.userId) };
}
export type FullOrder = ReturnType<typeof orderFull>;

/** Medal table grouped by organisation. */
export function medalTable(db: DB, filter: (r: DB["results"][number]) => boolean = () => true) {
  const table: Record<string, { G: number; S: number; B: number }> = {};
  for (const r of db.results) {
    if (!r.published || !["GOLD", "SILVER", "BRONZE"].includes(r.award) || !filter(r)) continue;
    table[r.organizationName] ??= { G: 0, S: 0, B: 0 };
    table[r.organizationName][r.award[0] as "G" | "S" | "B"]++;
  }
  return Object.entries(table).sort((a, b) => b[1].G - a[1].G || b[1].S - a[1].S || b[1].B - a[1].B);
}

export const isPaid = (db: DB, orderId: string) => db.payments.some((p) => p.orderId === orderId && (p.status === "SUCCESS" || p.status === "VERIFIED"));
