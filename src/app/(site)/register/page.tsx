import { RegisterForm } from "@/components/shop/RegisterForm";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="container-x max-w-3xl! py-14">
      <RegisterForm next={next} />
    </div>
  );
}
