import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getT } from "@/lib/i18n";
import { getCart } from "@/server/registration";
import { CheckoutFlow, type Slot } from "@/components/shop/CheckoutFlow";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const s = await requireUser("/checkout");
  if (!s.orgId) return <div className="container-x py-24 text-center"><p>Admin accounts can&apos;t register entries.</p><Link href="/login" className="btn-dark mt-4">Switch account</Link></div>;
  const [{ L }, cart, org] = await Promise.all([
    getT(),
    getCart(s.uid),
    db.organization.findUnique({ where: { id: s.orgId }, include: { participants: { orderBy: { fullName: "asc" }, select: { id: true, fullName: true, position: true } } } }),
  ]);
  if (!cart?.items.length || !org) redirect("/cart");
  const slots: Slot[] = cart.items.flatMap((i) =>
    Array.from({ length: i.quantity }, (_, n) => ({
      key: `${i.id}-${n}`, classId: i.classId, code: i.class.code, name: L(i.class, "name"),
      fee: org.isMember ? i.class.feeMember : i.class.feeNonMember,
      min: i.class.minTeamSize, max: i.class.maxTeamSize, team: i.class.entryType === "TEAM",
    })),
  );
  return (
    <div className="container-x py-12">
      <p className="eyebrow">Secure checkout</p>
      <h1 className="h-display mb-10 mt-2 text-4xl">Complete your registration</h1>
      <CheckoutFlow
        slots={slots}
        roster={org.participants}
        orgName={org.name}
        member={org.isMember}
        billing={{ billingName: org.name, billingEmail: org.contactEmail, billingPhone: org.phone, billingAddress: org.address ?? `${org.city}, ${org.state}` }}
      />
    </div>
  );
}
