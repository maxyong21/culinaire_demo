"use client";
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDemo, useHydrated } from "./store";
import { activeEdition, adminEdition } from "./queries";
import { useT } from "@/lib/i18n";

/** One-stop hook for pages: data, session, active edition and translations. */
export function useApp() {
  const s = useDemo();
  const tr = useT();
  return { ...s, ...tr, edition: activeEdition(s.db), adminEd: adminEdition(s.db, s.adminEditionId) };
}

/** Client-side replacement for the old middleware: redirect to /login when not allowed. */
export function useGuard(role?: "ADMIN") {
  const { session } = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  const allowed = !!session && (!role || session.role === role);
  useEffect(() => {
    if (!hydrated) return;
    if (!session) router.replace(`/login/?next=${encodeURIComponent(path + (sp.toString() ? `?${sp}` : ""))}`);
    else if (role && session.role !== role) router.replace("/account/");
  }, [hydrated, session, role, router, path, sp]);
  return { ready: hydrated && allowed, session };
}

/** FormData → plain string record (checkboxes become "on"). */
export const fdo = (fd: FormData) => Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])) as Record<string, string>;
