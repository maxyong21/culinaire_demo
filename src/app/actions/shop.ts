"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getActiveEdition, regState, slotConsumingWhere, slotUsage } from "@/server/edition";
import { nextOrderNo, orgEntriesInClass } from "@/server/registration";
import { sendMail } from "@/server/mail";
import { audit } from "@/server/audit";
import { rm } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";

export type ActionResult = { ok?: boolean; error?: string; needLogin?: boolean; message?: string };

async function participantSession() {
  const s = await getSession();
  if (!s) return null;
  return s;
}

// ---------------- CART ----------------
export async function addToCartAction(classId: string, quantity = 1): Promise<ActionResult> {
  const s = await participantSession();
  if (!s) return { needLogin: true };
  if (!s.orgId) return { error: "Admin accounts cannot register entries. Log in as a participant." };
  const cls = await db.competitionClass.findUnique({ where: { id: classId }, include: { edition: true } });
  if (!cls) return { error: "Class not found." };
  const st = regState(cls.edition);
  if (st === "CLOSED" || st === "UPCOMING") return { error: "Registration is not open for this edition." };
  if (!cls.isOpen) return { error: "This class is closed for registration." };

  const cart = await db.cart.upsert({ where: { userId: s.uid }, create: { userId: s.uid, editionId: cls.editionId }, update: {} });
  if (cart.editionId !== cls.editionId) {
    await db.cartItem.deleteMany({ where: { cartId: cart.id } });
    await db.cart.update({ where: { id: cart.id }, data: { editionId: cls.editionId } });
  }
  const existing = await db.cartItem.findUnique({ where: { cartId_classId: { cartId: cart.id, classId } } });
  const wanted = (existing?.quantity ?? 0) + quantity;

  const used = await db.entry.count({ where: { classId, ...slotConsumingWhere() } });
  if (used + wanted > cls.slotLimit) {
    const left = Math.max(0, cls.slotLimit - used);
    return { error: left === 0 ? `${cls.code} is fully booked.` : `Only ${left} slot(s) left in ${cls.code}.` };
  }
  if (cls.maxEntriesPerOrg) {
    const mine = await orgEntriesInClass(s.orgId, classId);
    if (mine + wanted > cls.maxEntriesPerOrg) return { error: `Limit is ${cls.maxEntriesPerOrg} entr${cls.maxEntriesPerOrg > 1 ? "ies" : "y"} per organisation in ${cls.code} (you have ${mine} registered).` };
  }
  await db.cartItem.upsert({
    where: { cartId_classId: { cartId: cart.id, classId } },
    create: { cartId: cart.id, classId, quantity },
    update: { quantity: wanted },
  });
  revalidatePath("/", "layout");
  return { ok: true, message: `${cls.code} ${cls.nameEn} added to cart` };
}

export async function updateCartItemAction(itemId: string, quantity: number): Promise<ActionResult> {
  const s = await participantSession();
  if (!s) return { needLogin: true };
  const item = await db.cartItem.findFirst({ where: { id: itemId, cart: { userId: s.uid } }, include: { class: true } });
  if (!item) return { error: "Item not found" };
  if (quantity <= 0) {
    await db.cartItem.delete({ where: { id: itemId } });
  } else {
    const max = item.class.maxEntriesPerOrg ?? 99;
    if (quantity > max) return { error: `Maximum ${max} per organisation for ${item.class.code}.` };
    await db.cartItem.update({ where: { id: itemId }, data: { quantity } });
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------- ROSTER ----------------
const ParticipantSchema = z.object({
  fullName: z.string().min(3, "Full name required"),
  icOrPassport: z.string().min(5, "IC / passport required"),
  position: z.string().min(2, "Position required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
});

export async function addParticipantAction(input: z.infer<typeof ParticipantSchema>): Promise<ActionResult & { participant?: { id: string; fullName: string; position: string } }> {
  const s = await participantSession();
  if (!s?.orgId) return { error: "Please log in as a participant." };
  const p = ParticipantSchema.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const participant = await db.participant.create({ data: { ...p.data, email: p.data.email || null, organizationId: s.orgId }, select: { id: true, fullName: true, position: true } });
  revalidatePath("/account/participants");
  return { ok: true, participant };
}

export async function deleteParticipantAction(id: string) {
  const s = await participantSession();
  if (!s?.orgId) return;
  const inUse = await db.entryMember.count({ where: { participantId: id } });
  if (inUse) return;
  await db.participant.deleteMany({ where: { id, organizationId: s.orgId } });
  revalidatePath("/account/participants");
}

// ---------------- CHECKOUT ----------------
const CheckoutSchema = z.object({
  entries: z.array(z.object({ classId: z.string(), members: z.array(z.string()).min(1) })).min(1),
  billingName: z.string().min(2, "Billing name required"),
  billingEmail: z.string().email("Valid billing email required"),
  billingPhone: z.string().min(6, "Phone required"),
  billingAddress: z.string().min(5, "Billing address required"),
  paymentMethod: z.enum(["FPX", "CARD", "EWALLET", "INVOICE"]),
  agree: z.literal(true, { error: "Please accept the competition rules" }),
});

export async function submitCheckoutAction(payload: unknown): Promise<ActionResult & { redirectTo?: string }> {
  const s = await participantSession();
  if (!s) return { needLogin: true };
  if (!s.orgId) return { error: "Admin accounts cannot register." };
  const parsed = CheckoutSchema.safeParse(payload);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const edition = await getActiveEdition();
  if (!edition) return { error: "No active edition" };
  const st = regState(edition);
  if (st === "CLOSED" || st === "UPCOMING") return { error: "Registration is closed." };

  const org = await db.organization.findUnique({ where: { id: s.orgId }, include: { participants: { select: { id: true } } } });
  if (!org) return { error: "Organisation not found" };
  const roster = new Set(org.participants.map((p) => p.id));
  const classes = await db.competitionClass.findMany({ where: { id: { in: [...new Set(d.entries.map((e) => e.classId))] }, editionId: edition.id } });
  const byId = Object.fromEntries(classes.map((c) => [c.id, c]));

  // validation: team sizes, roster membership, duplicates in class
  const seenInClass = new Set<string>();
  for (const e of d.entries) {
    const c = byId[e.classId];
    if (!c) return { error: "A class in your cart is no longer available." };
    if (!c.isOpen) return { error: `${c.code} is closed for registration.` };
    if (new Set(e.members).size !== e.members.length) return { error: `${c.code}: the same person is selected twice in one entry.` };
    if (e.members.length < c.minTeamSize || e.members.length > c.maxTeamSize) return { error: `${c.code} requires ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""} competitor(s) per entry.` };
    for (const m of e.members) {
      if (!roster.has(m)) return { error: "Selected competitor is not in your roster." };
      const k = `${c.id}:${m}`;
      if (seenInClass.has(k)) return { error: `${c.code}: a competitor can only enter a class once.` };
      seenInClass.add(k);
    }
  }

  const perClass: Record<string, number> = {};
  for (const e of d.entries) perClass[e.classId] = (perClass[e.classId] ?? 0) + 1;
  const orderNo = await nextOrderNo(`CM${String(edition.year).slice(2)}`);

  try {
    const order = await db.$transaction(async (tx) => {
      // Re-check capacity inside the transaction (SQLite serialises writers; on Postgres use SELECT … FOR UPDATE)
      for (const [classId, n] of Object.entries(perClass)) {
        const c = byId[classId];
        const used = await tx.entry.count({ where: { classId, ...slotConsumingWhere() } });
        if (used + n > c.slotLimit) throw new Error(`${c.code} ${c.nameEn} only has ${Math.max(0, c.slotLimit - used)} slot(s) left.`);
        if (c.maxEntriesPerOrg) {
          const mine = await tx.entry.count({ where: { classId, ...slotConsumingWhere({ organizationId: org.id }) } });
          if (mine + n > c.maxEntriesPerOrg) throw new Error(`${c.code}: limit of ${c.maxEntriesPerOrg} per organisation reached.`);
        }
      }
      const total = d.entries.reduce((sum, e) => sum + (org.isMember ? byId[e.classId].feeMember : byId[e.classId].feeNonMember), 0);
      const isInvoice = d.paymentMethod === "INVOICE";
      const o = await tx.order.create({
        data: {
          orderNo, editionId: edition.id, userId: s.uid, organizationId: org.id,
          status: isInvoice ? "SUBMITTED" : "PENDING_PAYMENT", paymentMethod: d.paymentMethod, total,
          billingName: d.billingName, billingEmail: d.billingEmail, billingPhone: d.billingPhone, billingAddress: d.billingAddress,
          submittedAt: isInvoice ? new Date() : null,
          entries: {
            create: d.entries.map((e) => ({
              classId: e.classId,
              fee: org.isMember ? byId[e.classId].feeMember : byId[e.classId].feeNonMember,
              members: { create: e.members.map((pid, i) => ({ participantId: pid, isCaptain: i === 0 })) },
            })),
          },
          payments: { create: { method: d.paymentMethod, amount: total, status: isInvoice ? "AWAITING_VERIFICATION" : "PENDING" } },
        },
      });
      await tx.cartItem.deleteMany({ where: { cart: { userId: s.uid } } });
      return o;
    });
    await audit(s.email, "Order", order.id, "CREATED", `${order.orderNo} · ${d.entries.length} entries · ${rm(order.total)} · ${d.paymentMethod}`);
    if (d.paymentMethod === "INVOICE") {
      await sendApplicationReceived(order.id);
      revalidatePath("/", "layout");
      return { ok: true, redirectTo: `/checkout/result/${order.orderNo}` };
    }
    revalidatePath("/", "layout");
    return { ok: true, redirectTo: `/checkout/pay/${order.orderNo}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Checkout failed" };
  }
}

async function sendApplicationReceived(orderId: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { entries: { include: { class: true } }, edition: true } });
  if (!o) return;
  const rows = o.entries.map((e) => `<tr><td style="padding:6px 0">${e.class.code} · ${e.class.nameEn}</td><td style="text-align:right">${rm(e.fee)}</td></tr>`).join("");
  const invoice = o.paymentMethod === "INVOICE"
    ? `<p><b>Payment by invoice:</b> please transfer ${rm(o.total)} to <i>Culinaire Malaysia (Demo) · Demo Bank 5140-1234-5678</i> quoting <b>${o.orderNo}</b>, then upload the proof of payment in your account.</p>`
    : `<p>Payment received via ${PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS].label}.</p>`;
  await sendMail(o.billingEmail, `Application received · ${o.orderNo}`,
    `<p>Thank you for registering for <b>${o.edition.name}</b>. Your application is now with the secretariat for review.</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}<tr><td style="border-top:1px solid #ddd;padding-top:8px"><b>Total</b></td><td style="border-top:1px solid #ddd;text-align:right"><b>${rm(o.total)}</b></td></tr></table>${invoice}
     <p>You'll receive another email once each entry is approved, with your entry numbers and QR passes.</p>`, "application_received");
}

// ---------------- MOCK PAYMENT ----------------
export async function simulatePaymentAction(orderNo: string, outcome: "success" | "failure" | "timeout", channel: string): Promise<ActionResult & { redirectTo?: string }> {
  const s = await participantSession();
  if (!s) return { needLogin: true };
  const order = await db.order.findUnique({ where: { orderNo }, include: { payments: { orderBy: { createdAt: "desc" } } } });
  if (!order || (order.userId !== s.uid && s.role !== "ADMIN")) return { error: "Order not found" };
  if (order.status !== "PENDING_PAYMENT") return { redirectTo: `/checkout/result/${orderNo}` };

  const last = order.payments[0];
  const ref = `MOCK-${order.paymentMethod}-${Math.floor(Math.random() * 900000 + 100000)}`;
  const data = outcome === "success"
    ? { status: "SUCCESS", gatewayRef: ref, channel, paidAt: new Date(), failureReason: null }
    : { status: "FAILED", channel, failureReason: outcome === "timeout" ? "Session timed out at the bank (simulated)" : "Transaction declined by issuer (simulated)" };
  if (last && last.status === "PENDING") await db.payment.update({ where: { id: last.id }, data });
  else await db.payment.create({ data: { orderId: order.id, method: order.paymentMethod, amount: order.total, ...data } });

  if (outcome === "success") {
    await db.order.update({ where: { id: order.id }, data: { status: "SUBMITTED", submittedAt: new Date() } });
    await audit(s.email, "Order", order.id, "PAID", `${ref} via ${channel}`);
    await sendApplicationReceived(order.id);
  } else {
    await audit(s.email, "Order", order.id, "PAYMENT_FAILED", data.failureReason ?? "");
  }
  revalidatePath("/account");
  return { ok: true, redirectTo: `/checkout/result/${orderNo}` };
}

export async function switchToInvoiceAction(orderNo: string) {
  const s = await participantSession();
  if (!s) redirect("/login");
  const order = await db.order.findUnique({ where: { orderNo } });
  if (!order || order.userId !== s.uid || order.status !== "PENDING_PAYMENT") redirect("/account");
  await db.order.update({ where: { id: order.id }, data: { paymentMethod: "INVOICE", status: "SUBMITTED", submittedAt: new Date() } });
  await db.payment.create({ data: { orderId: order.id, method: "INVOICE", amount: order.total, status: "AWAITING_VERIFICATION" } });
  await sendApplicationReceived(order.id);
  redirect(`/checkout/result/${orderNo}`);
}

export async function cancelOrderAction(orderNo: string) {
  const s = await participantSession();
  if (!s) redirect("/login");
  const order = await db.order.findUnique({ where: { orderNo } });
  if (order && order.userId === s.uid && order.status === "PENDING_PAYMENT") {
    await db.order.update({ where: { id: order.id }, data: { status: "CANCELLED" } });
    await db.entry.updateMany({ where: { orderId: order.id }, data: { status: "WITHDRAWN" } });
    await audit(s.email, "Order", order.id, "CANCELLED", "Cancelled by participant");
  }
  revalidatePath("/account");
  redirect("/account");
}

export async function uploadProofAction(orderNo: string, fd: FormData): Promise<ActionResult> {
  const s = await participantSession();
  if (!s) return { needLogin: true };
  const order = await db.order.findUnique({ where: { orderNo }, include: { payments: { orderBy: { createdAt: "desc" } } } });
  if (!order || order.userId !== s.uid) return { error: "Order not found" };
  const file = fd.get("proof");
  if (!(file instanceof File) || file.size === 0) return { error: "Please choose a file." };
  if (file.size > 2 * 1024 * 1024) return { error: "File must be under 2 MB." };
  if (!/^(image\/(png|jpe?g|webp|svg\+xml)|application\/pdf)$/.test(file.type)) return { error: "Upload a PNG, JPG, WEBP or PDF." };
  // Demo storage: data URL in DB. Production: Vercel Blob / S3.
  const dataUrl = `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
  const pay = order.payments.find((p) => p.method === "INVOICE") ?? order.payments[0];
  if (pay) await db.payment.update({ where: { id: pay.id }, data: { proofUrl: dataUrl, status: "AWAITING_VERIFICATION" } });
  await audit(s.email, "Order", order.id, "PROOF_UPLOADED", file.name);
  await sendMail("secretariat@demo.culinaire.my", `Proof of payment uploaded · ${order.orderNo}`, `<p>${order.billingName} uploaded a proof of payment (${file.name}) for ${order.orderNo} (${rm(order.total)}). Please verify in the admin dashboard.</p>`, "proof_uploaded");
  revalidatePath(`/account/orders/${orderNo}`);
  return { ok: true, message: "Proof uploaded — the secretariat will verify it shortly." };
}

// helper for catalogue page
export async function getUsageForActive() {
  const e = await getActiveEdition();
  return e ? slotUsage(e.id) : {};
}
