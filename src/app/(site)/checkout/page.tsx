"use client";
import Link from "next/link";
import { useApp } from "@/lib/demo/hooks";
import { byId, cartOf, sortBy } from "@/lib/demo/queries";
import { Guard } from "@/components/site/Guard";
import { CheckoutFlow, type Slot } from "@/components/shop/CheckoutFlow";

function Checkout() {
  const { L, session, db } = useApp();
  const org = byId(db.organizations, session?.orgId);
  const items = cartOf(db, session!.uid)?.items ?? [];
  const empty = !items.length || !org;
  if (!session?.orgId) return <div className="container-x py-24 text-center"><p>Admin accounts can&apos;t register entries.</p><Link href="/login" className="btn-dark mt-4">Switch account</Link></div>;
  if (empty) return <div className="container-x py-24 text-center"><p className="text-stone">Redirecting… or your cart is empty.</p><Link href="/cart" className="btn-dark mt-6">Go to cart</Link></div>;
  const slots: Slot[] = items.flatMap((i) => {
    const c = byId(db.classes, i.classId)!;
    return Array.from({ length: i.quantity }, (_, n) => ({
      key: `${i.classId}-${n}`, classId: i.classId, code: c.code, name: L(c, "name"),
      fee: org!.isMember ? c.feeMember : c.feeNonMember,
      min: c.minTeamSize, max: c.maxTeamSize, team: c.entryType === "TEAM",
    }));
  });
  const roster = sortBy(db.participants.filter((p) => p.organizationId === org!.id), (p) => p.fullName).map((p) => ({ id: p.id, fullName: p.fullName, position: p.position }));
  return (
    <div className="container-x py-14 lg:py-20">
      <p className="eyebrow">Secure checkout</p>
      <h1 className="title-1 mb-12 mt-4">Complete your registration</h1>
      <CheckoutFlow
        slots={slots}
        roster={roster}
        orgName={org!.name}
        member={org!.isMember}
        billing={{ billingName: org!.name, billingEmail: org!.contactEmail, billingPhone: org!.phone, billingAddress: org!.address ?? `${org!.city}, ${org!.state}` }}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return <Guard><Checkout /></Guard>;
}
