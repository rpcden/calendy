import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders-store";
import { VK_CANCELLATION_PER_CALENDAR } from "@/lib/pricing";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id.toUpperCase());
  if (!order || !order.items.some((line) => line.kind === "vk-edition")) return NextResponse.json({ error: "VK Edition order not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const vkQty = order.items.reduce((sum, line) => sum + (line.kind === "vk-edition" ? line.qty : 0), 0);
  const requestedQty = Math.floor(Number(body.quantity));
  if (!Number.isInteger(requestedQty) || requestedQty < 1 || requestedQty > vkQty) return NextResponse.json({ error: "Enter a valid cancellation quantity." }, { status: 400 });
  if (order.cancellation && !["rejected", "refunded"].includes(order.cancellation.status)) return NextResponse.json({ error: "A cancellation request is already under review." }, { status: 409 });
  const charge = requestedQty * VK_CANCELLATION_PER_CALENDAR;
  const paid = order.payment_method === "cod" ? order.booking_amount ?? 0 : order.payment_status === "paid" ? order.total : 0;
  const refund = Math.max(0, paid - charge);
  const cancellation = { quantity: requestedQty, charge, refund, status: "requested" as const };
  await updateOrder(order.id, { cancellation, status: "cancelled" });
  return NextResponse.json({ ok: true, calculation: { paid, cancellationCharge: charge, refund }, cancellation });
}
