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
    <div className="bg-cream py-16 lg:py-24">
      <div className="container-x">
        <p className="caption mb-6 text-center">Simulated payment · you are leaving the Culinaire checkout</p>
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
