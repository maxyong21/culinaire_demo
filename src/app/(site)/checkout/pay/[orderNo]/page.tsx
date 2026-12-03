import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { rm } from "@/lib/format";
import { simulatePaymentAction } from "@/app/actions/shop";
import { MockGateway } from "@/components/shop/MockGateway";

export const metadata = { title: "Payment" };

export default async function PayPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const s = await requireUser(`/checkout/pay/${orderNo}`);
  const order = await db.order.findUnique({ where: { orderNo }, include: { edition: true } });
  if (!order || (order.userId !== s.uid && s.role !== "ADMIN")) notFound();
  if (order.status !== "PENDING_PAYMENT") redirect(`/checkout/result/${orderNo}`);
  return (
    <div className="bg-slate-100 py-14">
      <div className="container-x">
        <MockGateway
          method={order.paymentMethod}
          amount={rm(order.total)}
          reference={order.orderNo}
          merchant={`Culinaire Malaysia ${order.edition.year}`}
          pay={simulatePaymentAction.bind(null, orderNo)}
        />
      </div>
    </div>
  );
}
