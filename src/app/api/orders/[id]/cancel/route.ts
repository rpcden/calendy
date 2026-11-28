import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders-store";
import { quoteCancellation } from "@/lib/cancellation";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id.toUpperCase());
  if (!order || !order.items.some((line) => line.kind === "vk-edition")) return NextResponse.json({ error: "VK Edition order not found." }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  if (order.cancellation?.status === "refunded") return NextResponse.json({ error: "A refund is already recorded for this order. Message us to change it." }, { status: 409 });
  if (order.cancellation && order.cancellation.status !== "rejected") return NextResponse.json({ error: "A cancellation request is already under review." }, { status: 409 });
  const quote = quoteCancellation(order, Math.floor(Number(body.quantity)), typeof body.lineKey === "string" && body.lineKey ? body.lineKey : undefined);
  if ("error" in quote) return NextResponse.json({ error: quote.error }, { status: 400 });
  const cancellation = {
    quantity: quote.quantity,
    charge: quote.charge,
    refund: quote.refund,
    status: "requested" as const,
    line_key: quote.lineKey,
    payment_confirmed: quote.paymentConfirmed,
    remaining_cod: quote.remainingCod,
  };
  // A partial cancellation leaves the rest of the order active.
  await updateOrder(order.id, { cancellation, ...(quote.wholeOrder ? { status: "cancelled" as const } : {}) });
  return NextResponse.json({ ok: true, calculation: { paid: quote.paid, cancellationCharge: quote.charge, refund: quote.refund }, cancellation });
}
