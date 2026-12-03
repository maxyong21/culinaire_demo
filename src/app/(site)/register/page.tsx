"use client";
import { useSearchParams } from "next/navigation";
import { RegisterForm } from "@/components/shop/RegisterForm";
import { AuthShell } from "@/components/site/AuthShell";
import { IMG } from "@/lib/imagery";

export default function RegisterPage() {
  const next = useSearchParams().get("next") ?? undefined;
  return (
    <AuthShell image={IMG.register} quote="One account per hotel or institution — register any number of competitors and classes in a single checkout.">
      <RegisterForm next={next} />
    </AuthShell>
  );
}
