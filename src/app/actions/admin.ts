"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { audit } from "@/server/audit";
import { sendMail } from "@/server/mail";
import { recomputeOrderStatus } from "@/server/registration";
import { runSeed } from "@/server/seed";
import { rm } from "@/lib/format";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const num = (fd: FormData, k: string) => Number(fd.get(k) ?? 0);
const sen = (fd: FormData, k: string) => Math.round(Number(fd.get(k) ?? 0) * 100);

// ------------- edition switcher -------------
export async function switchAdminEditionAction(fd: FormData) {
  await requireAdmin();
  (await cookies()).set("cm_admin_edition", str(fd, "editionId"), { path: "/" });
  revalidatePath("/admin", "layout");
}

// ------------- application review -------------
async function assignEntryNo(entryId: string) {
  const e = await db.entry.findUnique({ where: { id: entryId }, include: { class: true } });
  if (!e || e.entryNo) return;
  const taken = await db.entry.findMany({ where: { classId: e.classId, entryNo: { not: null } }, select: { entryNo: true } });
  const max = taken.reduce((m, t) => Math.max(m, Number(t.entryNo!.split("-").pop()) || 0), 0);
  await db.entry.update({ where: { id: entryId }, data: { entryNo: `${e.class.code}-${String(max + 1).padStart(3, "0")}` } });
}

function isPaid(payments: { status: string }[]) {
  return payments.some((p) => p.status === "SUCCESS" || p.status === "VERIFIED");
}

async function notifyDecision(orderId: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { entries: { include: { class: true } }, edition: true } });
  if (!o) return;
  const rows = o.entries.map((e) => `<li><b>${e.class.code}</b> ${e.class.nameEn} — ${e.status === "APPROVED" ? `✅ Approved · entry no. <b>${e.entryNo}</b>` : e.status === "REJECTED" ? `❌ Not approved${e.rejectionReason ? ` (${e.rejectionReason})` : ""}` : "⏳ Pending"}</li>`).join("");
  await sendMail(o.billingEmail, `Application update · ${o.orderNo}`, `<p>The secretariat has reviewed your application for <b>${o.edition.name}</b>:</p><ul>${rows}</ul><p>Approved competitors can download their QR entry passes from <i>My Account</i>.</p>`, "application_decision");
}

export async function reviewEntryAction(entryId: string, decision: "APPROVED" | "REJECTED" | "PENDING", fd?: FormData) {
  const admin = await requireAdmin();
  const e = await db.entry.findUnique({ where: { id: entryId }, include: { order: { include: { payments: true } }, class: true } });
  if (!e) return;
  if (decision === "APPROVED" && !isPaid(e.order.payments)) {
    redirect(`/admin/applications/${e.orderId}?err=${encodeURIComponent("Payment must be received/verified before approving entries.")}`);
  }
  const reason = fd ? str(fd, "reason") : "";
  await db.entry.update({ where: { id: entryId }, data: { status: decision, rejectionReason: decision === "REJECTED" ? reason || "Did not meet class requirements." : null } });
  if (decision === "APPROVED") await assignEntryNo(entryId);
  await audit(admin.email, "Entry", entryId, decision, `${e.class.code} in ${e.order.orderNo}${reason ? ` · ${reason}` : ""}`);
  const st = await recomputeOrderStatus(e.orderId);
  if (st && st !== "SUBMITTED") await notifyDecision(e.orderId);
  revalidatePath(`/admin/applications/${e.orderId}`);
}

export async function approveAllAction(orderId: string) {
  const admin = await requireAdmin();
  const o = await db.order.findUnique({ where: { id: orderId }, include: { entries: true, payments: true } });
  if (!o) return;
  if (!isPaid(o.payments)) redirect(`/admin/applications/${orderId}?err=${encodeURIComponent("Verify payment before approving.")}`);
  for (const e of o.entries.filter((x) => x.status === "PENDING")) {
    await db.entry.update({ where: { id: e.id }, data: { status: "APPROVED", rejectionReason: null } });
    await assignEntryNo(e.id);
  }
  await audit(admin.email, "Order", orderId, "APPROVED_ALL", o.orderNo);
  await recomputeOrderStatus(orderId);
  await notifyDecision(orderId);
  revalidatePath(`/admin/applications/${orderId}`);
}

export async function bulkApproveAction(fd: FormData) {
  const admin = await requireAdmin();
  const ids = fd.getAll("ids").map(String);
  let done = 0, skipped = 0;
  for (const id of ids) {
    const o = await db.order.findUnique({ where: { id }, include: { entries: true, payments: true } });
    if (!o || o.status !== "SUBMITTED" || !isPaid(o.payments)) { skipped++; continue; }
    for (const e of o.entries.filter((x) => x.status === "PENDING")) {
      await db.entry.update({ where: { id: e.id }, data: { status: "APPROVED" } });
      await assignEntryNo(e.id);
    }
    await recomputeOrderStatus(id);
    await notifyDecision(id);
    done++;
  }
  await audit(admin.email, "Order", "bulk", "BULK_APPROVED", `${done} approved, ${skipped} skipped`);
  revalidatePath("/admin/applications");
  redirect(`/admin/applications?msg=${encodeURIComponent(`${done} application(s) approved${skipped ? `, ${skipped} skipped (unpaid or not in review)` : ""}.`)}`);
}

export async function verifyPaymentAction(paymentId: string, ok: boolean) {
  const admin = await requireAdmin();
  const p = await db.payment.findUnique({ where: { id: paymentId }, include: { order: true } });
  if (!p) return;
  await db.payment.update({ where: { id: paymentId }, data: ok ? { status: "VERIFIED", paidAt: new Date(), gatewayRef: p.gatewayRef ?? `IBG-${Date.now().toString().slice(-6)}` } : { status: "FAILED", failureReason: "Proof rejected by secretariat" } });
  await audit(admin.email, "Payment", paymentId, ok ? "VERIFIED" : "REJECTED", p.order.orderNo);
  await sendMail(p.order.billingEmail, ok ? `Payment verified · ${p.order.orderNo}` : `Payment proof not accepted · ${p.order.orderNo}`,
    ok ? `<p>We have verified your payment of ${rm(p.amount)}. Your entries will now be reviewed.</p>` : `<p>We could not match your proof of payment. Please upload a clearer bank slip in My Account.</p>`, "payment_verification");
  if (!ok) await db.payment.create({ data: { orderId: p.orderId, method: "INVOICE", amount: p.amount, status: "AWAITING_VERIFICATION" } });
  revalidatePath(`/admin/applications/${p.orderId}`);
}

export async function saveAdminNoteAction(orderId: string, fd: FormData) {
  const admin = await requireAdmin();
  await db.order.update({ where: { id: orderId }, data: { adminNotes: str(fd, "note") } });
  await audit(admin.email, "Order", orderId, "NOTE", str(fd, "note").slice(0, 80));
  revalidatePath(`/admin/applications/${orderId}`);
}

// ------------- editions -------------
export async function cloneEditionAction(fd: FormData) {
  const admin = await requireAdmin();
  const src = await db.edition.findUnique({ where: { id: str(fd, "sourceId") }, include: { categories: { include: { classes: true } }, judges: true, committee: true, sponsors: true, schedule: true } });
  if (!src) return;
  const year = num(fd, "year");
  if (await db.edition.findUnique({ where: { year } })) redirect(`/admin/editions?err=${encodeURIComponent(`Edition ${year} already exists.`)}`);
  const shift = (d: Date) => { const n = new Date(d); n.setFullYear(n.getFullYear() + (year - src.year)); return n; };
  const opt = (k: string) => fd.get(k) === "on";

  const ed = await db.edition.create({
    data: {
      year, slug: `cm${year}`, name: `Culinaire Malaysia ${year}`, ordinal: src.ordinal + Math.round((year - src.year) / 2), theme: "Theme to be announced", status: "DRAFT",
      startDate: shift(src.startDate), endDate: shift(src.endDate), venueName: src.venueName, venueAddress: src.venueAddress,
      regOpensAt: shift(src.regOpensAt), regClosesAt: shift(src.regClosesAt), summaryEn: src.summaryEn.replaceAll(String(src.year), String(year)), summaryMs: src.summaryMs,
      heroImage: src.heroImage, ticketPriceGeneral: src.ticketPriceGeneral, ticketPriceStudent: src.ticketPriceStudent, clonedFromId: src.id,
    },
  });
  const catMap: Record<string, string> = {};
  if (opt("classes")) {
    for (const c of src.categories) {
      const nc = await db.category.create({ data: { editionId: ed.id, slug: c.slug, code: c.code, nameEn: c.nameEn, nameMs: c.nameMs, descriptionEn: c.descriptionEn, descriptionMs: c.descriptionMs, image: c.image, sortOrder: c.sortOrder } });
      catMap[c.id] = nc.id;
      for (const k of c.classes) {
        const { id: _id, editionId: _e, categoryId: _c, ...rest } = k;
        void _id; void _e; void _c;
        await db.competitionClass.create({ data: { ...rest, editionId: ed.id, categoryId: nc.id, isOpen: true } });
      }
    }
  }
  if (opt("judges")) for (const j of src.judges) await db.editionJudge.create({ data: { editionId: ed.id, judgeId: j.judgeId, role: j.role, sortOrder: j.sortOrder } });
  if (opt("committee")) for (const m of src.committee) await db.committeeMember.create({ data: { editionId: ed.id, name: m.name, position: m.position, organisation: m.organisation, sortOrder: m.sortOrder } });
  if (opt("sponsors")) for (const s of src.sponsors) await db.editionSponsor.create({ data: { editionId: ed.id, sponsorId: s.sponsorId, tier: s.tier, sortOrder: s.sortOrder } });
  if (opt("schedule")) for (const s of src.schedule) await db.scheduleItem.create({ data: { editionId: ed.id, day: shift(s.day), startTime: s.startTime, endTime: s.endTime, titleEn: s.titleEn, titleMs: s.titleMs, location: s.location, type: s.type, categoryId: s.categoryId ? catMap[s.categoryId] ?? null : null } });

  await audit(admin.email, "Edition", ed.id, "CLONED", `CM${src.year} → CM${year}`);
  (await cookies()).set("cm_admin_edition", ed.id, { path: "/" });
  revalidatePath("/admin", "layout");
  redirect(`/admin/editions?msg=${encodeURIComponent(`CM${year} created as a draft from CM${src.year}. You are now editing CM${year}.`)}`);
}

export async function setEditionStatusAction(editionId: string, status: "ACTIVE" | "ARCHIVED" | "DRAFT") {
  const admin = await requireAdmin();
  if (status === "ACTIVE") await db.edition.updateMany({ where: { status: "ACTIVE", NOT: { id: editionId } }, data: { status: "ARCHIVED" } });
  const e = await db.edition.update({ where: { id: editionId }, data: { status } });
  await audit(admin.email, "Edition", editionId, status, `CM${e.year}`);
  revalidatePath("/", "layout");
}

export async function updateEditionAction(editionId: string, fd: FormData) {
  const admin = await requireAdmin();
  const d = (k: string, t = "09:00") => new Date(`${str(fd, k)}T${t}:00+08:00`);
  await db.edition.update({
    where: { id: editionId },
    data: {
      theme: str(fd, "theme"), venueName: str(fd, "venueName"), venueAddress: str(fd, "venueAddress"),
      startDate: d("startDate"), endDate: d("endDate", "18:00"), regOpensAt: d("regOpensAt"), regClosesAt: d("regClosesAt", "23:59"),
      regOverride: str(fd, "regOverride") || null, bannerEn: str(fd, "bannerEn") || null, bannerMs: str(fd, "bannerMs") || null,
      summaryEn: str(fd, "summaryEn"), ticketPriceGeneral: sen(fd, "ticketPriceGeneral"), ticketPriceStudent: sen(fd, "ticketPriceStudent"),
    },
  });
  await audit(admin.email, "Edition", editionId, "UPDATED", "settings");
  revalidatePath("/", "layout");
  redirect(`/admin/editions?msg=${encodeURIComponent("Edition settings saved — public site updated.")}`);
}

// ------------- classes -------------
export async function updateClassAction(classId: string, fd: FormData) {
  const admin = await requireAdmin();
  await db.competitionClass.update({
    where: { id: classId },
    data: { nameEn: str(fd, "nameEn"), feeMember: sen(fd, "feeMember"), feeNonMember: sen(fd, "feeNonMember"), slotLimit: num(fd, "slotLimit"), maxEntriesPerOrg: num(fd, "maxEntriesPerOrg") || null, isOpen: fd.get("isOpen") === "on" },
  });
  await audit(admin.email, "Class", classId, "UPDATED", str(fd, "nameEn"));
  revalidatePath("/", "layout");
}

export async function createClassAction(fd: FormData) {
  const admin = await requireAdmin();
  const cat = await db.category.findUnique({ where: { id: str(fd, "categoryId") }, include: { _count: { select: { classes: true } } } });
  if (!cat) return;
  const code = str(fd, "code").toUpperCase() || `${cat.code}-${String(cat._count.classes + 1).padStart(2, "0")}`;
  const name = str(fd, "nameEn");
  const team = fd.get("team") === "on";
  await db.competitionClass.create({
    data: { editionId: cat.editionId, categoryId: cat.id, code, nameEn: name, nameMs: name, descriptionEn: `${name}.`, descriptionMs: `${name}.`, entryType: team ? "TEAM" : "INDIVIDUAL", minTeamSize: team ? 2 : 1, maxTeamSize: team ? 3 : 1, feeMember: sen(fd, "feeMember"), feeNonMember: sen(fd, "feeNonMember"), slotLimit: num(fd, "slotLimit") || 20, maxEntriesPerOrg: team ? 1 : 3, sortOrder: cat._count.classes },
  });
  await audit(admin.email, "Class", code, "CREATED", name);
  revalidatePath("/", "layout");
}

// ------------- generic content -------------
export async function saveJudgeAction(fd: FormData) {
  const admin = await requireAdmin();
  const editionId = str(fd, "editionId");
  const id = str(fd, "id");
  const data = { name: str(fd, "name"), title: str(fd, "title"), country: str(fd, "country"), bioEn: str(fd, "bio"), bioMs: str(fd, "bio"), credentials: str(fd, "title") };
  if (id) await db.judge.update({ where: { id }, data });
  else {
    const j = await db.judge.create({ data });
    const n = await db.editionJudge.count({ where: { editionId } });
    await db.editionJudge.create({ data: { editionId, judgeId: j.id, sortOrder: n } });
  }
  await audit(admin.email, "Judge", id || "new", id ? "UPDATED" : "CREATED", data.name);
  revalidatePath("/", "layout");
}

export async function removeJudgeAction(editionId: string, judgeId: string) {
  await requireAdmin();
  await db.editionJudge.delete({ where: { editionId_judgeId: { editionId, judgeId } } });
  revalidatePath("/", "layout");
}

export async function saveCommitteeAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = { name: str(fd, "name"), position: str(fd, "position"), organisation: str(fd, "organisation") };
  if (id) await db.committeeMember.update({ where: { id }, data });
  else await db.committeeMember.create({ data: { ...data, editionId: str(fd, "editionId"), sortOrder: 99 } });
  revalidatePath("/", "layout");
}

export async function deleteCommitteeAction(id: string) {
  await requireAdmin();
  await db.committeeMember.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function saveScheduleAction(fd: FormData) {
  await requireAdmin();
  const id = str(fd, "id");
  const data = { day: new Date(`${str(fd, "day")}T00:00:00+08:00`), startTime: str(fd, "startTime"), endTime: str(fd, "endTime"), titleEn: str(fd, "titleEn"), titleMs: str(fd, "titleMs") || str(fd, "titleEn"), location: str(fd, "location"), type: str(fd, "type") || "COMPETITION" };
  if (id) await db.scheduleItem.update({ where: { id }, data });
  else await db.scheduleItem.create({ data: { ...data, editionId: str(fd, "editionId") } });
  revalidatePath("/", "layout");
}

export async function deleteScheduleAction(id: string) {
  await requireAdmin();
  await db.scheduleItem.delete({ where: { id } });
  revalidatePath("/", "layout");
}

export async function saveSponsorAction(fd: FormData) {
  await requireAdmin();
  const editionId = str(fd, "editionId");
  const sponsorId = str(fd, "sponsorId");
  const tier = str(fd, "tier");
  if (sponsorId) {
    await db.editionSponsor.upsert({ where: { editionId_sponsorId: { editionId, sponsorId } }, create: { editionId, sponsorId, tier }, update: { tier } });
  } else {
    const name = str(fd, "name");
    const s = await db.sponsor.create({ data: { name, website: str(fd, "website") || "https://example.com", color: str(fd, "color") || "#16130f", initials: name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() } });
    await db.editionSponsor.create({ data: { editionId, sponsorId: s.id, tier, sortOrder: 99 } });
  }
  revalidatePath("/", "layout");
}

export async function removeSponsorAction(editionId: string, sponsorId: string) {
  await requireAdmin();
  await db.editionSponsor.delete({ where: { editionId_sponsorId: { editionId, sponsorId } } });
  revalidatePath("/", "layout");
}

export async function saveNewsAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = str(fd, "id");
  const title = str(fd, "titleEn");
  const body = str(fd, "bodyEn");
  const html = body.split(/\n{2,}/).map((p) => `<p>${p.replace(/</g, "&lt;")}</p>`).join("");
  const data = {
    titleEn: title, titleMs: str(fd, "titleMs") || title, excerptEn: str(fd, "excerptEn"), excerptMs: str(fd, "excerptEn"),
    bodyEn: html, bodyMs: html, cover: str(fd, "cover") || "/seed/p02.jpg", coverAlt: title,
    isPinned: fd.get("isPinned") === "on", publishedAt: fd.get("publish") === "on" ? new Date() : null, editionId: str(fd, "editionId") || null,
  };
  if (id) await db.newsPost.update({ where: { id }, data });
  else await db.newsPost.create({ data: { ...data, slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}-${Date.now().toString(36)}` } });
  await audit(admin.email, "News", id || "new", id ? "UPDATED" : "CREATED", title);
  revalidatePath("/", "layout");
  redirect("/admin/news?msg=" + encodeURIComponent(data.publishedAt ? "Post published — it's live on the website." : "Draft saved."));
}

export async function deleteNewsAction(id: string) {
  await requireAdmin();
  await db.newsPost.delete({ where: { id } });
  revalidatePath("/", "layout");
}

// ------------- results -------------
export async function saveResultsAction(classId: string, fd: FormData) {
  const admin = await requireAdmin();
  const cls = await db.competitionClass.findUnique({ where: { id: classId }, include: { edition: true } });
  if (!cls) return;
  const entries = await db.entry.findMany({ where: { classId, status: "APPROVED" }, include: { members: { include: { participant: true } }, order: { include: { organization: true } } } });
  await db.result.deleteMany({ where: { classId } });
  const rows = entries
    .map((e) => ({ e, score: Number(fd.get(`score_${e.id}`) || 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  for (const [i, { e, score }] of rows.entries()) {
    const award = score >= 90 ? "GOLD" : score >= 80 ? "SILVER" : score >= 70 ? "BRONZE" : "DIPLOMA";
    const names = e.members.map((m) => m.participant.fullName);
    await db.result.create({
      data: { editionId: cls.editionId, classId, award, score, isBestInClass: i === 0 && award === "GOLD", winnerName: names.length > 1 ? `${names[0]} et al.` : names[0], organizationName: e.order.organization.name, published: fd.get("publish") === "on" },
    });
  }
  await audit(admin.email, "Results", classId, fd.get("publish") === "on" ? "PUBLISHED" : "SAVED", `${cls.code}: ${rows.length} scores`);
  revalidatePath("/", "layout");
  redirect(`/admin/results?class=${classId}&msg=${encodeURIComponent(fd.get("publish") === "on" ? `${cls.code} results published to the Hall of Fame.` : `${cls.code} results saved as draft.`)}`);
}

// ------------- demo reset -------------
export async function resetDemoAction() {
  await requireAdmin();
  if (process.env.DEMO_MODE !== "true") return;
  await runSeed(db, () => {});
  (await cookies()).delete("cm_admin_edition");
  revalidatePath("/", "layout");
  redirect("/admin?msg=" + encodeURIComponent("Demo data has been reset."));
}
