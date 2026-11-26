import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders-store";

export async function POST(req: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !secret) {
    return NextResponse.json(
      { error: "Online payment is not available right now. Choose Cash on Delivery instead." },
      { status: 503 },
    );
  }

  const { orderId } = (await req.json().catch(() => ({}))) as { orderId?: string };
  const order = orderId ? await getOrder(orderId) : null;
  if (!order || (order.payment_status === "paid" && order.payment_method !== "cod")) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const amountRupees = order.payment_method === "cod" && order.booking_amount
    ? order.booking_amount
    : order.total;
  if (order.razorpay_order_id) {
    return NextResponse.json({ error: "A payment attempt already exists for this order. Refresh your order page before retrying." }, { status: 409 });
  }

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${keyId}:${secret}`).toString("base64"),
    },
    body: JSON.stringify({ amount: amountRupees * 100, currency: "INR", receipt: order.id }),
  });
  if (!res.ok) {
    console.error("Razorpay order failed", res.status, await res.text());
    return NextResponse.json({ error: "Could not start the payment. Please try again." }, { status: 502 });
  }
  const rp = (await res.json()) as { id: string };
  await updateOrder(order.id, { razorpay_order_id: rp.id });

  return NextResponse.json({
    key: keyId,
    razorpayOrderId: rp.id,
    amount: amountRupees * 100,
    name: order.customer.name,
    phone: order.customer.phone,
    email: order.customer.email,
  });
}
