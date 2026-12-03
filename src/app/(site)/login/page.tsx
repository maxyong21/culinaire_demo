import { LoginForm } from "@/components/shop/LoginForm";
import { AuthShell } from "@/components/site/AuthShell";
import { IMG } from "@/lib/imagery";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell image={IMG.auth} quote="Register your team, track every entry and download competitor passes — all in one place.">
      <LoginForm next={next} />
    </AuthShell>
  );
}
