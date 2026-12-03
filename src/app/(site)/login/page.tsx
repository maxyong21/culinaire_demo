import { LoginForm } from "@/components/shop/LoginForm";

export const metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-x max-w-5xl! py-14">
      <LoginForm next={next} />
    </div>
  );
}
