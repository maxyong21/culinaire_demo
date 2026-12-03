"use client";
// Client-side port of the former server actions. Same business rules, applied to the browser demo store.
import { getState, update, resetDemo } from "./store";
import { activeEdition, byId, consumesSlot, isPaid, orgEntriesInClass, regState } from "./queries";
import type { DB, DemoState, Order } from "./types";
import { rm } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/constants";

export type Result = { ok?: boolean; error?: string; needLogin?: boolean; message?: string; redirectTo?: string };

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const now = () => new Date().toISOString();

function mail(d: DemoState, to: string, subject: string, body: string, template: string) {
  const html = `<div style="font-family:Georgia,serif;background:#faf7f2;padding:24px"><div style="max-width:560px;margin:auto;background:#fff;border:1px solid #e8dfd0">
  <div style="background:#16130f;color:#e9c98a;padding:20px 28px;font-size:20px;letter-spacing:.08em">CULINAIRE <span style="color:#fff">MALAYSIA</span></div>
  <div style="padding:28px;font-family:Arial,sans-serif;color:#2b2620;font-size:14px;line-height:1.6"><h2 style="font-family:Georgia,serif;font-weight:normal;margin-top:0">${subject}</h2>${body}</div>
  <div style="padding:16px 28px;border-top:1px solid #eee;color:#8a8178;font-size:12px;font-family:Arial,sans-serif">This is a demo email from the Culinaire Malaysia prototype. No real message was sent.</div></div></div>`;
  d.db.emailLog.unshift({ id: uid(), to, subject, html, template, createdAt: now() });
}
function audit(d: DemoState, entity: string, entityId: string, action: string, detail?: string) {
  d.db.auditLog.unshift({ id: uid(), actor: d.session?.email ?? "system", entity, entityId, action, detail: detail ?? null, createdAt: now() });
}

// ───────────── auth / locale ─────────────
export function login(email: string, password: string, next?: string): Result {
  const u = getState().db.users.find((x) => x.email === email.trim().toLowerCase());
  if (!u || u.password !== password) return { error: "Invalid email or password." };
  update((d) => { d.session = { uid: u.id, email: u.email, name: u.name, role: u.role, orgId: u.organizationId }; });
  return { ok: true, redirectTo: next && next.startsWith("/") && !next.startsWith("//") ? next : u.role === "ADMIN" ? "/admin" : "/account" };
}
export function logout() { update((d) => { d.session = null; }); }
export function register(f: Record<string, string>): Result {
  const need = ["name", "email", "password", "orgName", "city", "state", "phone"];
  for (const k of need) if (!f[k] || f[k].trim().length < 2) return { error: `Please complete: ${k}` };
  if (!/^\S+@\S+\.\S+$/.test(f.email)) return { error: "Enter a valid email" };
  if (f.password.length < 6) return { error: "Password must be at least 6 characters" };
  const email = f.email.toLowerCase();
  if (getState().db.users.some((u) => u.email === email)) return { error: "An account with this email already exists." };
  update((d) => {
    const orgId = uid(), userId = uid();
    d.db.organizations.push({ id: orgId, name: f.orgName, type: f.orgType || "HOTEL", isMember: false, city: f.city, state: f.state, contactEmail: email, phone: f.phone, address: null, createdAt: now() });
    d.db.users.push({ id: userId, email, password: f.password, name: f.name, role: "PARTICIPANT", organizationId: orgId, createdAt: now() });
    d.session = { uid: userId, email, name: f.name, role: "PARTICIPANT", orgId };
    mail(d, email, "Welcome to Culinaire Malaysia", `<p>Hi ${f.name},</p><p>Your account for <b>${f.orgName}</b> is ready. Add your competitors under <i>My Account → Team roster</i>, then browse classes and register.</p>`, "welcome");
  });
  return { ok: true, redirectTo: f.next && f.next.startsWith("/") ? f.next : "/account" };
}
export function setLocale(l: "en" | "ms") { update((d) => { d.locale = l; }); }

// ───────────── cart ─────────────
export function addToCart(classId: string, quantity = 1): Result {
  const { db, session } = getState();
  if (!session) return { needLogin: true };
  if (!session.orgId) return { error: "Admin accounts cannot register entries. Log in as a participant." };
  const cls = byId(db.classes, classId); const ed = cls && byId(db.editions, cls.editionId);
  if (!cls || !ed) return { error: "Class not found." };
  const st = regState(ed);
  if (st === "CLOSED" || st === "UPCOMING") return { error: "Registration is not open for this edition." };
  if (!cls.isOpen) return { error: "This class is closed for registration." };
  const cart = db.carts.find((c) => c.userId === session.uid && c.editionId === cls.editionId);
  const wanted = (cart?.items.find((i) => i.classId === classId)?.quantity ?? 0) + quantity;
  const used = db.entries.filter((e) => e.classId === classId && consumesSlot(db, e)).length;
  if (used + wanted > cls.slotLimit) {
    const left = Math.max(0, cls.slotLimit - used);
    return { error: left === 0 ? `${cls.code} is fully booked.` : `Only ${left} slot(s) left in ${cls.code}.` };
  }
  if (cls.maxEntriesPerOrg) {
    const mine = orgEntriesInClass(db, session.orgId, classId);
    if (mine + wanted > cls.maxEntriesPerOrg) return { error: `Limit is ${cls.maxEntriesPerOrg} entr${cls.maxEntriesPerOrg > 1 ? "ies" : "y"} per organisation in ${cls.code} (you have ${mine} registered).` };
  }
  update((d) => {
    let c = d.db.carts.find((x) => x.userId === session.uid);
    if (!c) { c = { userId: session.uid, editionId: cls.editionId, items: [] }; d.db.carts.push(c); }
    if (c.editionId !== cls.editionId) { c.editionId = cls.editionId; c.items = []; }
    const it = c.items.find((i) => i.classId === classId);
    if (it) it.quantity = wanted; else c.items.push({ classId, quantity });
  });
  return { ok: true, message: `${cls.code} ${cls.nameEn} added to cart` };
}
export function updateCartItem(classId: string, quantity: number): Result {
  const { db, session } = getState();
  if (!session) return { needLogin: true };
  const cls = byId(db.classes, classId);
  if (quantity > 0 && cls?.maxEntriesPerOrg && quantity > cls.maxEntriesPerOrg) return { error: `Maximum ${cls.maxEntriesPerOrg} per organisation for ${cls.code}.` };
  update((d) => {
    const c = d.db.carts.find((x) => x.userId === session.uid); if (!c) return;
    c.items = quantity <= 0 ? c.items.filter((i) => i.classId !== classId) : c.items.map((i) => (i.classId === classId ? { ...i, quantity } : i));
  });
  return { ok: true };
}

// ───────────── roster ─────────────
export function addParticipant(f: { fullName: string; icOrPassport: string; position: string; email?: string; phone?: string }): Result & { participant?: { id: string; fullName: string; position: string } } {
  const { session } = getState();
  if (!session?.orgId) return { error: "Please log in as a participant." };
  if (!f.fullName || f.fullName.trim().length < 3) return { error: "Full name required" };
  if (!f.icOrPassport || f.icOrPassport.trim().length < 5) return { error: "IC / passport required" };
  if (!f.position || f.position.trim().length < 2) return { error: "Position required" };
  const p = { id: uid(), organizationId: session.orgId, fullName: f.fullName.trim(), icOrPassport: f.icOrPassport.trim(), position: f.position.trim(), email: f.email || null, phone: f.phone || null, nationality: "Malaysian", createdAt: now() };
  update((d) => { d.db.participants.push(p); });
  return { ok: true, participant: { id: p.id, fullName: p.fullName, position: p.position } };
}
export function deleteParticipant(id: string) {
  const { db, session } = getState();
  if (!session?.orgId || db.entryMembers.some((m) => m.participantId === id)) return;
  update((d) => { d.db.participants = d.db.participants.filter((p) => !(p.id === id && p.organizationId === session.orgId)); });
}

// ───────────── checkout & payment ─────────────
function nextOrderNo(db: DB, prefix: string) {
  let n = db.orders.length + 201;
  let c = `${prefix}-${String(n).padStart(6, "0")}`;
  while (db.orders.some((o) => o.orderNo === c)) c = `${prefix}-${String(++n).padStart(6, "0")}`;
  return c;
}
function applicationReceived(d: DemoState, o: Order) {
  const ed = byId(d.db.editions, o.editionId)!;
  const rows = d.db.entries.filter((e) => e.orderId === o.id).map((e) => { const c = byId(d.db.classes, e.classId)!; return `<tr><td style="padding:6px 0">${c.code} · ${c.nameEn}</td><td style="text-align:right">${rm(e.fee)}</td></tr>`; }).join("");
  const inv = o.paymentMethod === "INVOICE"
    ? `<p><b>Payment by invoice:</b> please transfer ${rm(o.total)} to <i>Culinaire Malaysia (Demo) · Demo Bank 5140-1234-5678</i> quoting <b>${o.orderNo}</b>, then upload the proof of payment in your account.</p>`
    : `<p>Payment received via ${PAYMENT_METHODS[o.paymentMethod as keyof typeof PAYMENT_METHODS].label}.</p>`;
  mail(d, o.billingEmail, `Application received · ${o.orderNo}`, `<p>Thank you for registering for <b>${ed.name}</b>. Your application is now with the secretariat for review.</p><table style="width:100%;border-collapse:collapse;font-size:14px">${rows}<tr><td style="border-top:1px solid #ddd;padding-top:8px"><b>Total</b></td><td style="border-top:1px solid #ddd;text-align:right"><b>${rm(o.total)}</b></td></tr></table>${inv}<p>You'll receive another email once each entry is approved, with your entry numbers and QR passes.</p>`, "application_received");
}

export function submitCheckout(p: { entries: { classId: string; members: string[] }[]; billingName: string; billingEmail: string; billingPhone: string; billingAddress: string; paymentMethod: string; agree: boolean }): Result {
  const { db, session } = getState();
  if (!session) return { needLogin: true };
  if (!session.orgId) return { error: "Admin accounts cannot register." };
  if (!p.entries.length) return { error: "Your cart is empty." };
  if (p.billingName.length < 2) return { error: "Billing name required" };
  if (!/^\S+@\S+\.\S+$/.test(p.billingEmail)) return { error: "Valid billing email required" };
  if (p.billingPhone.length < 6) return { error: "Phone required" };
  if (p.billingAddress.length < 5) return { error: "Billing address required" };
  if (!p.agree) return { error: "Please accept the competition rules" };
  const ed = activeEdition(db);
  const st = regState(ed);
  if (st === "CLOSED" || st === "UPCOMING") return { error: "Registration is closed." };
  const org = byId(db.organizations, session.orgId)!;
  const roster = new Set(db.participants.filter((x) => x.organizationId === org.id).map((x) => x.id));
  const seen = new Set<string>();
  for (const e of p.entries) {
    const c = byId(db.classes, e.classId);
    if (!c || c.editionId !== ed.id) return { error: "A class in your cart is no longer available." };
    if (!c.isOpen) return { error: `${c.code} is closed for registration.` };
    if (new Set(e.members).size !== e.members.length) return { error: `${c.code}: the same person is selected twice in one entry.` };
    if (e.members.length < c.minTeamSize || e.members.length > c.maxTeamSize) return { error: `${c.code} requires ${c.minTeamSize}${c.maxTeamSize > c.minTeamSize ? `–${c.maxTeamSize}` : ""} competitor(s) per entry.` };
    for (const m of e.members) {
      if (!roster.has(m)) return { error: "Selected competitor is not in your roster." };
      if (seen.has(`${c.id}:${m}`)) return { error: `${c.code}: a competitor can only enter a class once.` };
      seen.add(`${c.id}:${m}`);
    }
  }
  const perClass: Record<string, number> = {};
  for (const e of p.entries) perClass[e.classId] = (perClass[e.classId] ?? 0) + 1;
  for (const [classId, n] of Object.entries(perClass)) {
    const c = byId(db.classes, classId)!;
    const used = db.entries.filter((e) => e.classId === classId && consumesSlot(db, e)).length;
    if (used + n > c.slotLimit) return { error: `${c.code} ${c.nameEn} only has ${Math.max(0, c.slotLimit - used)} slot(s) left.` };
    if (c.maxEntriesPerOrg && orgEntriesInClass(db, org.id, classId) + n > c.maxEntriesPerOrg) return { error: `${c.code}: limit of ${c.maxEntriesPerOrg} per organisation reached.` };
  }
  const isInvoice = p.paymentMethod === "INVOICE";
  const fee = (classId: string) => { const c = byId(db.classes, classId)!; return org.isMember ? c.feeMember : c.feeNonMember; };
  const total = p.entries.reduce((a, e) => a + fee(e.classId), 0);
  const orderNo = nextOrderNo(db, `CM${String(ed.year).slice(2)}`);
  update((d) => {
    const o: Order = { id: uid(), orderNo, editionId: ed.id, userId: session.uid, organizationId: org.id, status: isInvoice ? "SUBMITTED" : "PENDING_PAYMENT", paymentMethod: p.paymentMethod, total, billingName: p.billingName, billingEmail: p.billingEmail, billingPhone: p.billingPhone, billingAddress: p.billingAddress, adminNotes: null, submittedAt: isInvoice ? now() : null, reviewedAt: null, createdAt: now() };
    d.db.orders.push(o);
    for (const e of p.entries) {
      const entryId = uid();
      d.db.entries.push({ id: entryId, orderId: o.id, classId: e.classId, entryNo: null, status: "PENDING", fee: fee(e.classId), qrToken: uid() + uid(), rejectionReason: null, createdAt: now() });
      e.members.forEach((pid, i) => d.db.entryMembers.push({ entryId, participantId: pid, isCaptain: i === 0 }));
    }
    d.db.payments.push({ id: uid(), orderId: o.id, method: p.paymentMethod, status: isInvoice ? "AWAITING_VERIFICATION" : "PENDING", amount: total, gatewayRef: null, channel: null, proofUrl: null, failureReason: null, paidAt: null, createdAt: now() });
    d.db.carts = d.db.carts.filter((c) => c.userId !== session.uid);
    audit(d, "Order", o.id, "CREATED", `${orderNo} · ${p.entries.length} entries · ${rm(total)} · ${p.paymentMethod}`);
    if (isInvoice) applicationReceived(d, o);
  });
  return { ok: true, redirectTo: isInvoice ? `/checkout/result/?no=${orderNo}` : `/checkout/pay/?no=${orderNo}` };
}

export function simulatePayment(orderNo: string, outcome: "success" | "failure" | "timeout", channel: string): Result {
  const { db, session } = getState();
  if (!session) return { needLogin: true };
  const o = db.orders.find((x) => x.orderNo === orderNo);
  if (!o || (o.userId !== session.uid && session.role !== "ADMIN")) return { error: "Order not found" };
  if (o.status !== "PENDING_PAYMENT") return { redirectTo: `/checkout/result/?no=${orderNo}` };
  const ref = `MOCK-${o.paymentMethod}-${Math.floor(Math.random() * 900000 + 100000)}`;
  update((d) => {
    const ord = d.db.orders.find((x) => x.id === o.id)!;
    const last = d.db.payments.filter((p) => p.orderId === o.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
    const data = outcome === "success"
      ? { status: "SUCCESS", gatewayRef: ref, channel, paidAt: now(), failureReason: null }
      : { status: "FAILED", channel, failureReason: outcome === "timeout" ? "Session timed out at the bank (simulated)" : "Transaction declined by issuer (simulated)" };
    if (last && last.status === "PENDING") Object.assign(last, data);
    else d.db.payments.push({ id: uid(), orderId: o.id, method: o.paymentMethod, amount: o.total, gatewayRef: null, proofUrl: null, paidAt: null, createdAt: now(), ...data } as DB["payments"][number]);
    if (outcome === "success") {
      ord.status = "SUBMITTED"; ord.submittedAt = now();
      audit(d, "Order", o.id, "PAID", `${ref} via ${channel}`);
      applicationReceived(d, ord);
    } else audit(d, "Order", o.id, "PAYMENT_FAILED", data.failureReason ?? "");
  });
  return { ok: true, redirectTo: `/checkout/result/?no=${orderNo}` };
}
export function switchToInvoice(orderNo: string): Result {
  const { db, session } = getState();
  const o = db.orders.find((x) => x.orderNo === orderNo);
  if (!session || !o || o.userId !== session.uid || o.status !== "PENDING_PAYMENT") return { redirectTo: "/account" };
  update((d) => {
    const ord = d.db.orders.find((x) => x.id === o.id)!;
    ord.paymentMethod = "INVOICE"; ord.status = "SUBMITTED"; ord.submittedAt = now();
    d.db.payments.push({ id: uid(), orderId: o.id, method: "INVOICE", amount: o.total, status: "AWAITING_VERIFICATION", gatewayRef: null, channel: null, proofUrl: null, failureReason: null, paidAt: null, createdAt: now() });
    applicationReceived(d, ord);
  });
  return { ok: true, redirectTo: `/checkout/result/?no=${orderNo}` };
}
export function cancelOrder(orderNo: string): Result {
  const { db, session } = getState();
  const o = db.orders.find((x) => x.orderNo === orderNo);
  if (session && o && o.userId === session.uid && o.status === "PENDING_PAYMENT") {
    update((d) => {
      d.db.orders.find((x) => x.id === o.id)!.status = "CANCELLED";
      d.db.entries.filter((e) => e.orderId === o.id).forEach((e) => (e.status = "WITHDRAWN"));
      audit(d, "Order", o.id, "CANCELLED", "Cancelled by participant");
    });
  }
  return { redirectTo: "/account" };
}
export async function uploadProof(orderNo: string, file: File | null): Promise<Result> {
  const { db, session } = getState();
  const o = db.orders.find((x) => x.orderNo === orderNo);
  if (!session || !o || o.userId !== session.uid) return { error: "Order not found" };
  if (!file || file.size === 0) return { error: "Please choose a file." };
  if (file.size > 1.5 * 1024 * 1024) return { error: "File must be under 1.5 MB in this demo." };
  if (!/^(image\/(png|jpe?g|webp|svg\+xml)|application\/pdf)$/.test(file.type)) return { error: "Upload a PNG, JPG, WEBP or PDF." };
  const dataUrl = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(file); });
  update((d) => {
    const pays = d.db.payments.filter((p) => p.orderId === o.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const pay = pays.find((p) => p.method === "INVOICE") ?? pays[0];
    if (pay) { pay.proofUrl = dataUrl; pay.status = "AWAITING_VERIFICATION"; }
    audit(d, "Order", o.id, "PROOF_UPLOADED", file.name);
    mail(d, "secretariat@demo.culinaire.my", `Proof of payment uploaded · ${o.orderNo}`, `<p>${o.billingName} uploaded a proof of payment (${file.name}) for ${o.orderNo} (${rm(o.total)}). Please verify in the admin dashboard.</p>`, "proof_uploaded");
  });
  return { ok: true, message: "Proof uploaded — the secretariat will verify it shortly." };
}

// ───────────── visitor tickets ─────────────
export function createTicketOrder(f: { general: number; student: number; buyerName: string; buyerEmail: string; institution?: string; method: string }): Result {
  if (f.general + f.student === 0) return { error: "Choose at least one ticket." };
  if (!f.buyerName || f.buyerName.length < 2) return { error: "Name required" };
  if (!/^\S+@\S+\.\S+$/.test(f.buyerEmail)) return { error: "Valid email required" };
  if (f.student > 0 && !f.institution) return { error: "Student tickets need an institution name (student ID checked at entrance)." };
  const ed = activeEdition(getState().db);
  const orderNo = `TK${String(ed.year).slice(2)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  update((d) => {
    const id = uid();
    d.db.ticketOrders.push({ id, orderNo, editionId: ed.id, buyerName: f.buyerName, buyerEmail: f.buyerEmail, institution: f.institution || null, status: "PENDING", method: f.method, total: f.general * ed.ticketPriceGeneral + f.student * ed.ticketPriceStudent, createdAt: now() });
    [...Array(f.general).fill("GENERAL"), ...Array(f.student).fill("STUDENT")].forEach((type) => d.db.tickets.push({ id: uid(), ticketOrderId: id, type, qrToken: uid() + uid(), checkedInAt: null }));
  });
  return { ok: true, redirectTo: `/tickets/pay/?no=${orderNo}` };
}
export function payTicket(orderNo: string, outcome: "success" | "failure" | "timeout", channel: string): Result {
  const o = getState().db.ticketOrders.find((x) => x.orderNo === orderNo);
  if (!o) return { error: "Order not found" };
  if (o.status === "PAID") return { redirectTo: `/tickets/view/?no=${orderNo}` };
  if (outcome !== "success") {
    update((d) => { d.db.ticketOrders.find((x) => x.id === o.id)!.status = "FAILED"; });
    return { error: outcome === "timeout" ? "The bank session timed out (simulated). Please try again." : "Payment declined (simulated). Please try again or use another method." };
  }
  update((d) => {
    d.db.ticketOrders.find((x) => x.id === o.id)!.status = "PAID";
    const n = d.db.tickets.filter((t) => t.ticketOrderId === o.id).length;
    mail(d, o.buyerEmail, `Your tickets · Culinaire Malaysia`, `<p>Hi ${o.buyerName},</p><p>Thanks for your purchase of ${n} ticket(s) (${rm(o.total)}) via ${channel}. Show the QR codes at the entrance.</p><p>Order: <b>${o.orderNo}</b></p>`, "ticket_purchase");
  });
  return { ok: true, redirectTo: `/tickets/view/?no=${orderNo}` };
}

// ───────────── admin ─────────────
const isAdmin = () => getState().session?.role === "ADMIN";
export function switchAdminEdition(id: string) { update((d) => { d.adminEditionId = id; }); }

function assignEntryNo(d: DemoState, entryId: string) {
  const e = d.db.entries.find((x) => x.id === entryId)!; if (e.entryNo) return;
  const c = byId(d.db.classes, e.classId)!;
  const max = d.db.entries.filter((x) => x.classId === e.classId && x.entryNo).reduce((m, x) => Math.max(m, Number(x.entryNo!.split("-").pop()) || 0), 0);
  e.entryNo = `${c.code}-${String(max + 1).padStart(3, "0")}`;
}
function recompute(d: DemoState, orderId: string) {
  const o = d.db.orders.find((x) => x.id === orderId)!;
  if (o.status === "PENDING_PAYMENT" || o.status === "CANCELLED") return o.status;
  const active = d.db.entries.filter((e) => e.orderId === orderId && e.status !== "WITHDRAWN");
  const ap = active.filter((e) => e.status === "APPROVED").length, rj = active.filter((e) => e.status === "REJECTED").length, pend = active.length - ap - rj;
  o.status = pend > 0 ? "SUBMITTED" : ap === active.length ? "APPROVED" : rj === active.length ? "REJECTED" : "PARTIALLY_APPROVED";
  if (pend === 0) o.reviewedAt = now();
  return o.status;
}
function notifyDecision(d: DemoState, orderId: string) {
  const o = d.db.orders.find((x) => x.id === orderId)!; const ed = byId(d.db.editions, o.editionId)!;
  const rows = d.db.entries.filter((e) => e.orderId === orderId).map((e) => { const c = byId(d.db.classes, e.classId)!; return `<li><b>${c.code}</b> ${c.nameEn} — ${e.status === "APPROVED" ? `✅ Approved · entry no. <b>${e.entryNo}</b>` : e.status === "REJECTED" ? `❌ Not approved${e.rejectionReason ? ` (${e.rejectionReason})` : ""}` : "⏳ Pending"}</li>`; }).join("");
  mail(d, o.billingEmail, `Application update · ${o.orderNo}`, `<p>The secretariat has reviewed your application for <b>${ed.name}</b>:</p><ul>${rows}</ul><p>Approved competitors can download their QR entry passes from <i>My Account</i>.</p>`, "application_decision");
}

export function reviewEntry(entryId: string, decision: "APPROVED" | "REJECTED" | "PENDING", reason = ""): Result {
  if (!isAdmin()) return { error: "Admin only" };
  const { db } = getState(); const e = byId(db.entries, entryId); if (!e) return { error: "Entry not found" };
  if (decision === "APPROVED" && !isPaid(db, e.orderId)) return { error: "Payment must be received/verified before approving entries." };
  update((d) => {
    const en = d.db.entries.find((x) => x.id === entryId)!;
    en.status = decision; en.rejectionReason = decision === "REJECTED" ? reason || "Did not meet class requirements." : null;
    if (decision === "APPROVED") assignEntryNo(d, entryId);
    audit(d, "Entry", entryId, decision, reason || undefined);
    const st = recompute(d, en.orderId);
    if (st && st !== "SUBMITTED") notifyDecision(d, en.orderId);
  });
  return { ok: true };
}
export function approveAll(orderId: string): Result {
  if (!isAdmin()) return { error: "Admin only" };
  if (!isPaid(getState().db, orderId)) return { error: "Verify payment before approving." };
  update((d) => {
    d.db.entries.filter((e) => e.orderId === orderId && e.status === "PENDING").forEach((e) => { e.status = "APPROVED"; e.rejectionReason = null; assignEntryNo(d, e.id); });
    audit(d, "Order", orderId, "APPROVED_ALL", byId(d.db.orders, orderId)?.orderNo);
    recompute(d, orderId); notifyDecision(d, orderId);
  });
  return { ok: true };
}
export function bulkApprove(ids: string[]): Result {
  if (!isAdmin()) return { error: "Admin only" };
  let done = 0, skipped = 0;
  update((d) => {
    for (const id of ids) {
      const o = d.db.orders.find((x) => x.id === id);
      if (!o || o.status !== "SUBMITTED" || !isPaid(d.db, id)) { skipped++; continue; }
      d.db.entries.filter((e) => e.orderId === id && e.status === "PENDING").forEach((e) => { e.status = "APPROVED"; assignEntryNo(d, e.id); });
      recompute(d, id); notifyDecision(d, id); done++;
    }
    audit(d, "Order", "bulk", "BULK_APPROVED", `${done} approved, ${skipped} skipped`);
  });
  return { ok: true, message: `${done} application(s) approved${skipped ? `, ${skipped} skipped (unpaid or not in review)` : ""}.` };
}
export function verifyPayment(paymentId: string, ok: boolean): Result {
  if (!isAdmin()) return { error: "Admin only" };
  update((d) => {
    const p = d.db.payments.find((x) => x.id === paymentId); if (!p) return;
    const o = d.db.orders.find((x) => x.id === p.orderId)!;
    if (ok) { p.status = "VERIFIED"; p.paidAt = now(); p.gatewayRef = p.gatewayRef ?? `IBG-${Date.now().toString().slice(-6)}`; }
    else { p.status = "FAILED"; p.failureReason = "Proof rejected by secretariat"; d.db.payments.push({ id: uid(), orderId: p.orderId, method: "INVOICE", amount: p.amount, status: "AWAITING_VERIFICATION", gatewayRef: null, channel: null, proofUrl: null, failureReason: null, paidAt: null, createdAt: now() }); }
    audit(d, "Payment", paymentId, ok ? "VERIFIED" : "REJECTED", o.orderNo);
    mail(d, o.billingEmail, ok ? `Payment verified · ${o.orderNo}` : `Payment proof not accepted · ${o.orderNo}`, ok ? `<p>We have verified your payment of ${rm(p.amount)}. Your entries will now be reviewed.</p>` : `<p>We could not match your proof of payment. Please upload a clearer bank slip in My Account.</p>`, "payment_verification");
  });
  return { ok: true };
}
export function saveAdminNote(orderId: string, note: string) {
  update((d) => { d.db.orders.find((x) => x.id === orderId)!.adminNotes = note; audit(d, "Order", orderId, "NOTE", note.slice(0, 80)); });
}

// editions
export function cloneEdition(sourceId: string, year: number, opt: Record<string, boolean>): Result {
  const { db } = getState(); const src = byId(db.editions, sourceId); if (!src) return { error: "Source not found" };
  if (db.editions.some((e) => e.year === year)) return { error: `Edition ${year} already exists.` };
  const shift = (s: string) => { const n = new Date(s); n.setFullYear(n.getFullYear() + (year - src.year)); return n.toISOString(); };
  const newId = uid();
  update((d) => {
    d.db.editions.push({ ...src, id: newId, year, slug: `cm${year}`, name: `Culinaire Malaysia ${year}`, ordinal: src.ordinal + Math.round((year - src.year) / 2), theme: "Theme to be announced", status: "DRAFT", startDate: shift(src.startDate), endDate: shift(src.endDate), regOpensAt: shift(src.regOpensAt), regClosesAt: shift(src.regClosesAt), regOverride: null, summaryEn: src.summaryEn.replaceAll(String(src.year), String(year)), clonedFromId: src.id, createdAt: now() });
    const catMap: Record<string, string> = {};
    if (opt.classes) for (const c of d.db.categories.filter((x) => x.editionId === src.id)) {
      const nc = { ...c, id: uid(), editionId: newId }; catMap[c.id] = nc.id; d.db.categories.push(nc);
      for (const k of d.db.classes.filter((x) => x.categoryId === c.id)) d.db.classes.push({ ...k, id: uid(), editionId: newId, categoryId: nc.id, isOpen: true });
    }
    if (opt.judges) d.db.editionJudges.filter((j) => j.editionId === src.id).forEach((j) => d.db.editionJudges.push({ ...j, editionId: newId }));
    if (opt.committee) d.db.committee.filter((m) => m.editionId === src.id).forEach((m) => d.db.committee.push({ ...m, id: uid(), editionId: newId }));
    if (opt.sponsors) d.db.editionSponsors.filter((s) => s.editionId === src.id).forEach((s) => d.db.editionSponsors.push({ ...s, editionId: newId }));
    if (opt.schedule) d.db.schedule.filter((s) => s.editionId === src.id).forEach((s) => d.db.schedule.push({ ...s, id: uid(), editionId: newId, day: shift(s.day), categoryId: s.categoryId ? catMap[s.categoryId] ?? null : null }));
    audit(d, "Edition", newId, "CLONED", `CM${src.year} → CM${year}`);
    d.adminEditionId = newId;
  });
  return { ok: true, message: `CM${year} created as a draft from CM${src.year}. You are now editing CM${year}.` };
}
export function setEditionStatus(id: string, status: "ACTIVE" | "ARCHIVED" | "DRAFT") {
  update((d) => {
    if (status === "ACTIVE") d.db.editions.forEach((e) => { if (e.status === "ACTIVE" && e.id !== id) e.status = "ARCHIVED"; });
    const e = d.db.editions.find((x) => x.id === id)!; e.status = status; audit(d, "Edition", id, status, `CM${e.year}`);
  });
}
export function updateEdition(id: string, f: Record<string, string>) {
  const dt = (v: string, tm: string) => new Date(`${v}T${tm}:00+08:00`).toISOString();
  update((d) => {
    const e = d.db.editions.find((x) => x.id === id)!;
    Object.assign(e, {
      theme: f.theme, venueName: f.venueName, venueAddress: f.venueAddress, startDate: dt(f.startDate, "09:00"), endDate: dt(f.endDate, "18:00"),
      regOpensAt: dt(f.regOpensAt, "09:00"), regClosesAt: dt(f.regClosesAt, "23:59"), regOverride: f.regOverride || null, bannerEn: f.bannerEn || null, bannerMs: f.bannerMs || null,
      summaryEn: f.summaryEn, ticketPriceGeneral: Math.round(Number(f.ticketPriceGeneral) * 100), ticketPriceStudent: Math.round(Number(f.ticketPriceStudent) * 100),
    });
    audit(d, "Edition", id, "UPDATED", "settings");
  });
}

// classes
export function updateClass(id: string, f: Record<string, string | boolean>) {
  update((d) => {
    const c = d.db.classes.find((x) => x.id === id)!;
    Object.assign(c, { nameEn: String(f.nameEn), feeMember: Math.round(Number(f.feeMember) * 100), feeNonMember: Math.round(Number(f.feeNonMember) * 100), slotLimit: Number(f.slotLimit), maxEntriesPerOrg: Number(f.maxEntriesPerOrg) || null, isOpen: !!f.isOpen });
    audit(d, "Class", id, "UPDATED", c.nameEn);
  });
}
export function createClass(f: Record<string, string | boolean>) {
  update((d) => {
    const cat = d.db.categories.find((x) => x.id === f.categoryId)!; const n = d.db.classes.filter((c) => c.categoryId === cat.id).length;
    const name = String(f.nameEn); const team = !!f.team;
    d.db.classes.push({ id: uid(), editionId: cat.editionId, categoryId: cat.id, code: String(f.code || `${cat.code}-${String(n + 1).padStart(2, "0")}`).toUpperCase(), nameEn: name, nameMs: name, descriptionEn: `${name}.`, descriptionMs: `${name}.`, entryType: team ? "TEAM" : "INDIVIDUAL", minTeamSize: team ? 2 : 1, maxTeamSize: team ? 3 : 1, feeMember: Math.round(Number(f.feeMember) * 100), feeNonMember: Math.round(Number(f.feeNonMember) * 100), slotLimit: Number(f.slotLimit) || 20, maxEntriesPerOrg: team ? 1 : 3, durationMins: 60, isOpen: true, sortOrder: n });
  });
}

// content
export function saveJudge(editionId: string, f: { id?: string; name: string; title: string; country: string; bio: string }) {
  update((d) => {
    const data = { name: f.name, title: f.title, country: f.country, bioEn: f.bio, bioMs: f.bio, credentials: f.title };
    if (f.id) Object.assign(d.db.judges.find((j) => j.id === f.id)!, data);
    else { const id = uid(); d.db.judges.push({ id, ...data }); d.db.editionJudges.push({ editionId, judgeId: id, role: "Judge", sortOrder: d.db.editionJudges.filter((j) => j.editionId === editionId).length }); }
  });
}
export const removeJudge = (editionId: string, judgeId: string) => update((d) => { d.db.editionJudges = d.db.editionJudges.filter((j) => !(j.editionId === editionId && j.judgeId === judgeId)); });
export function saveCommittee(editionId: string, f: { id?: string; name: string; position: string; organisation: string }) {
  update((d) => { if (f.id) Object.assign(d.db.committee.find((m) => m.id === f.id)!, f); else d.db.committee.push({ id: uid(), editionId, name: f.name, position: f.position, organisation: f.organisation, sortOrder: 99 }); });
}
export const deleteCommittee = (id: string) => update((d) => { d.db.committee = d.db.committee.filter((m) => m.id !== id); });
export function saveSchedule(editionId: string, f: { id?: string; day: string; startTime: string; endTime: string; titleEn: string; location: string; type: string }) {
  update((d) => {
    const data = { day: new Date(`${f.day}T00:00:00+08:00`).toISOString(), startTime: f.startTime, endTime: f.endTime, titleEn: f.titleEn, titleMs: f.titleEn, location: f.location, type: f.type || "COMPETITION" };
    if (f.id) Object.assign(d.db.schedule.find((s) => s.id === f.id)!, data); else d.db.schedule.push({ id: uid(), editionId, categoryId: null, ...data });
  });
}
export const deleteSchedule = (id: string) => update((d) => { d.db.schedule = d.db.schedule.filter((s) => s.id !== id); });
export function saveSponsor(editionId: string, f: { sponsorId?: string; tier: string; name?: string; website?: string; color?: string }) {
  update((d) => {
    if (f.sponsorId) {
      const es = d.db.editionSponsors.find((s) => s.editionId === editionId && s.sponsorId === f.sponsorId);
      if (es) es.tier = f.tier; else d.db.editionSponsors.push({ editionId, sponsorId: f.sponsorId, tier: f.tier, sortOrder: 99 });
    } else if (f.name) {
      const id = uid(); d.db.sponsors.push({ id, name: f.name, website: f.website || "https://example.com", color: f.color || "#16130f", initials: f.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() });
      d.db.editionSponsors.push({ editionId, sponsorId: id, tier: f.tier, sortOrder: 99 });
    }
  });
}
export const removeSponsor = (editionId: string, sponsorId: string) => update((d) => { d.db.editionSponsors = d.db.editionSponsors.filter((s) => !(s.editionId === editionId && s.sponsorId === sponsorId)); });
export function saveNews(f: { id?: string; editionId: string; titleEn: string; titleMs?: string; excerptEn: string; bodyEn: string; cover: string; isPinned: boolean; publish: boolean }): Result {
  if (!f.titleEn || !f.excerptEn || !f.bodyEn) return { error: "Title, summary and body are required." };
  const html = f.bodyEn.split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
  update((d) => {
    const data = { titleEn: f.titleEn, titleMs: f.titleMs || f.titleEn, excerptEn: f.excerptEn, excerptMs: f.excerptEn, bodyEn: html, bodyMs: html, cover: f.cover || "/seed/p02.jpg", coverAlt: f.titleEn, isPinned: f.isPinned, publishedAt: f.publish ? now() : null, editionId: f.editionId || null };
    if (f.id) Object.assign(d.db.news.find((n) => n.id === f.id)!, data);
    else d.db.news.push({ id: uid(), slug: `${f.titleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}-${Date.now().toString(36)}`, ...data });
    audit(d, "News", f.id || "new", f.id ? "UPDATED" : "CREATED", f.titleEn);
  });
  return { ok: true, message: f.publish ? "Post published — it's live on the website." : "Draft saved." };
}
export const deleteNews = (id: string) => update((d) => { d.db.news = d.db.news.filter((n) => n.id !== id); });

// results
export function saveResults(classId: string, scores: Record<string, number>, publish: boolean): Result {
  update((d) => {
    const cls = d.db.classes.find((c) => c.id === classId)!;
    d.db.results = d.db.results.filter((r) => r.classId !== classId);
    const rows = d.db.entries.filter((e) => e.classId === classId && e.status === "APPROVED").map((e) => ({ e, score: scores[e.id] || 0 })).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
    rows.forEach(({ e, score }, i) => {
      const award = score >= 90 ? "GOLD" : score >= 80 ? "SILVER" : score >= 70 ? "BRONZE" : "DIPLOMA";
      const names = d.db.entryMembers.filter((m) => m.entryId === e.id).map((m) => byId(d.db.participants, m.participantId)?.fullName ?? "");
      const org = byId(d.db.organizations, byId(d.db.orders, e.orderId)!.organizationId)!;
      d.db.results.push({ id: uid(), editionId: cls.editionId, classId, award, score, isBestInClass: i === 0 && award === "GOLD", winnerName: names.length > 1 ? `${names[0]} et al.` : names[0], organizationName: org.name, published: publish });
    });
    audit(d, "Results", classId, publish ? "PUBLISHED" : "SAVED", `${cls.code}: ${rows.length} scores`);
  });
  const c = byId(getState().db.classes, classId)!;
  return { ok: true, message: publish ? `${c.code} results published to the Hall of Fame.` : `${c.code} results saved as draft.` };
}

export function resetAll() { resetDemo(); }
