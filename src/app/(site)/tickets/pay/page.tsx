"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/demo/hooks";
import { byId } from "@/lib/demo/queries";
import { payTicket } from "@/lib/demo/actions";
import { rm } from "@/lib/format";
import { MockGateway } from "@/components/shop/MockGateway";

export default function TicketPay() {
  const orderNo = useSearchParams().get("no") ?? "";
  const router = useRouter();
  const { db } = useApp();
  const o0 = db.ticketOrders.find((x) => x.orderNo === orderNo);
  const paid = o0?.status === "PAID";
  useEffect(() => { if (paid) router.replace(`/tickets/view/?no=${orderNo}`); }, [paid, orderNo, router]);
  if (!o0) return <div className="container-x py-28 text-center"><h1 className="title-1">Not found</h1><Link href="/" className="btn-dark mt-8">Home</Link></div>;
  const o = { ...o0, edition: byId(db.editions, o0.editionId)! };
  return (
    <div className="bg-cream py-16 lg:py-24">
      <div className="container-x">
        <p className="caption mb-6 text-center">Simulated payment · you are leaving the Culinaire checkout</p>
        <MockGateway method={o.method} amount={rm(o.total)} reference={o.orderNo} merchant={`Culinaire Malaysia ${o.edition.year} Tickets`} pay={async (outcome, channel) => payTicket(orderNo, outcome, channel)} />
      </div>
    </div>
  );
}
