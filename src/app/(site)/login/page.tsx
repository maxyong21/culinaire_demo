"use client";
import { useSearchParams } from "next/navigation";
import { LoginForm } from "@/components/shop/LoginForm";
import { AuthShell } from "@/components/site/AuthShell";
import { IMG } from "@/lib/imagery";

export default function LoginPage() {
  const next = useSearchParams().get("next") ?? undefined;
  return (
    <AuthShell image={IMG.auth} quote="Register your team, track every entry and download competitor passes — all in one place.">
      <LoginForm next={next} />
    </AuthShell>
  );
}
