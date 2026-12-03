"use client";
import { useGuard } from "@/lib/demo/hooks";

/** Renders children only for signed-in users (or admins); otherwise redirects to login. */
export function Guard({ role, children }: { role?: "ADMIN"; children: React.ReactNode }) {
  const { ready } = useGuard(role);
  if (!ready) return <div className="flex min-h-[50vh] items-center justify-center"><span className="h-px w-16 animate-pulse bg-gold" /></div>;
  return <>{children}</>;
}
