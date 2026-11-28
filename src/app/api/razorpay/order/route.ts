import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders-store";
import { vkPricing } from "@/lib/pricing";

export async function POST(req: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) {
    return NextResponse.json(
      { error: "Online payment is not available right now. Choose Cash on Delivery instead." },
      { status: 503 },
    );
  }

  const { orderId, checkOnly } = (await req.json().catch(() => ({}))) as { orderId?: string; checkOnly?: boolean };
  const order = orderId ? await getOrder(orderId) : null;
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.payment_status === "paid") {
    return NextResponse.json({ error: `Payment is already recorded for order ${order.id}. Do not pay again.`, alreadyPaid: true }, { status: 409 });
  }
  const authorization = "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64");
  const failed = () => NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  let razorpayOrderId = order.razorpay_order_id;

  // Ask Razorpay first: a payment can succeed there without ever being verified here.
  if (razorpayOrderId) {
    const res = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(razorpayOrderId)}`, {
      headers: { Authorization: authorization },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Razorpay order lookup failed", res.status, await res.text());
      return failed();
    }
    const existing = (await res.json()) as { status?: string };
    if (existing.status === "paid") {
      return NextResponse.json({ error: `Razorpay shows order ${order.id} as paid. Do not pay again. Message us with this order number.`, alreadyPaid: true }, { status: 409 });
    }
  }
  // Used by checkout to confirm an earlier attempt is unpaid. Never starts a payment.
  if (checkOnly) return NextResponse.json({ ok: true });

  if (order.status === "cancelled" || (order.cancellation && order.cancellation.status !== "rejected")) {
    return NextResponse.json({ error: "This order has a cancellation request, so it cannot be paid." }, { status: 409 });
  }
  if (order.preorder_discount && !vkPricing().preorder) {
    return NextResponse.json({ error: "The pre-order offer has ended, so this saved order cannot be paid. Refresh the page to order at the current price." }, { status: 409 });
  }

  const amountRupees = order.payment_method === "cod" && order.booking_amount
    ? order.booking_amount
    : order.total;

  // Razorpay allows repeat attempts on one order, so a retry reuses it.
  if (!razorpayOrderId) {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: authorization },
      body: JSON.stringify({ amount: amountRupees * 100, currency: "INR", receipt: order.id }),
    });
    if (!res.ok) {
      console.error("Razorpay order failed", res.status, await res.text());
      return failed();
    }
    razorpayOrderId = ((await res.json()) as { id: string }).id;
    await updateOrder(order.id, { razorpay_order_id: razorpayOrderId });
  }

  return NextResponse.json({
    key: keyId,
    razorpayOrderId,
    amount: amountRupees * 100,
    name: order.customer.name,
    phone: order.customer.phone,
    email: order.customer.email,
  });
}
