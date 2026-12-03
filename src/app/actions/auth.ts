"use server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { clearSession, setSession } from "@/lib/auth";
import { LOCALE_COOKIE } from "@/lib/i18n";
import { sendMail } from "@/server/mail";

export type FormState = { error?: string; ok?: string } | undefined;

function safeNext(n: FormDataEntryValue | null, fallback: string) {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : fallback;
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return { error: "Invalid email or password." };
  await setSession({ uid: user.id, email: user.email, name: user.name, role: user.role as "ADMIN" | "PARTICIPANT", orgId: user.organizationId });
  redirect(safeNext(fd.get("next"), user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

const RegisterSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  orgName: z.string().min(2, "Organisation name is required"),
  orgType: z.enum(["HOTEL", "RESTAURANT", "INSTITUTION", "INDEPENDENT"]),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  phone: z.string().min(6, "Phone is required"),
});

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = RegisterSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (await db.user.findUnique({ where: { email: d.email.toLowerCase() } })) return { error: "An account with this email already exists." };
  const org = await db.organization.create({
    data: { name: d.orgName, type: d.orgType, city: d.city, state: d.state, phone: d.phone, contactEmail: d.email.toLowerCase(), isMember: false },
  });
  const user = await db.user.create({
    data: { email: d.email.toLowerCase(), name: d.name, passwordHash: await bcrypt.hash(d.password, 8), organizationId: org.id },
  });
  await sendMail(user.email, "Welcome to Culinaire Malaysia", `<p>Hi ${user.name},</p><p>Your account for <b>${org.name}</b> is ready. Add your competitors under <i>My Account → Team roster</i>, then browse classes and register.</p>`, "welcome");
  await setSession({ uid: user.id, email: user.email, name: user.name, role: "PARTICIPANT", orgId: org.id });
  redirect(safeNext(fd.get("next"), "/account"));
}

export async function setLocaleAction(locale: "en" | "ms") {
  const c = await cookies();
  c.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}
