import { RegisterForm } from "@/components/shop/RegisterForm";
import { AuthShell } from "@/components/site/AuthShell";
import { IMG } from "@/lib/imagery";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell image={IMG.register} quote="One account per hotel or institution — register any number of competitors and classes in a single checkout.">
      <RegisterForm next={next} />
    </AuthShell>
  );
}
