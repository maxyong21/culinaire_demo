"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { byId } from "@/lib/demo/queries";
import { simulatePayment } from "@/lib/demo/actions";
import { rm } from "@/lib/format";
import { Guard } from "@/components/site/Guard";
import { MockGateway } from "@/components/shop/MockGateway";

function Pay() {
  const orderNo = useSearchParams().get("no") ?? "";
  const router = useRouter();
  const { db, session } = useApp();
  const o = db.orders.find((x) => x.orderNo === orderNo);
  const done = !!o && o.status !== "PENDING_PAYMENT";
  useEffect(() => { if (done) router.replace(`/checkout/result/?no=${orderNo}`); }, [done, orderNo, router]);
  if (!o || (o.userId !== session?.uid && session?.role !== "ADMIN")) return <div className="container-x py-28 text-center"><h1 className="title-1">Order not found</h1><Link href="/account" className="btn-dark mt-8">My account</Link></div>;
  if (done) return <div className="min-h-[50vh]" />;
  const order = { ...o, edition: byId(db.editions, o.editionId)! };
  return (
    <div className="bg-cream py-16 lg:py-24">
      <div className="container-x">
        <p className="caption mb-6 text-center">Simulated payment · you are leaving the Culinaire checkout</p>
        <MockGateway
          method={order.paymentMethod}
          amount={rm(order.total)}
          reference={order.orderNo}
          merchant={`Culinaire Malaysia ${order.edition.year}`}
          pay={async (outcome, channel) => simulatePayment(orderNo, outcome, channel)}
        />
      </div>
    </div>
  );
}

export default function PayPage() {
  return <Guard><Pay /></Guard>;
}
