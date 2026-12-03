import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { rm } from "@/lib/format";
import { payTicketAction } from "@/app/actions/tickets";
import { MockGateway } from "@/components/shop/MockGateway";

export const metadata = { title: "Ticket payment" };

export default async function TicketPay({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const o = await db.ticketOrder.findUnique({ where: { orderNo }, include: { edition: true } });
  if (!o) notFound();
  if (o.status === "PAID") redirect(`/tickets/${orderNo}`);
  return (
    <div className="bg-slate-100 py-14">
      <div className="container-x">
        <MockGateway method={o.method} amount={rm(o.total)} reference={o.orderNo} merchant={`Culinaire Malaysia ${o.edition.year} Tickets`} pay={payTicketAction.bind(null, orderNo)} />
      </div>
    </div>
  );
}
