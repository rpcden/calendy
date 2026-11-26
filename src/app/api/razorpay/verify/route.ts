import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { getOrder, updateOrder } from "@/lib/orders-store";

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });

  const b = (await req.json().catch(() => ({}))) as Record<string, string | undefined>;
  const order = b.orderId ? await getOrder(b.orderId) : null;
  if (!order || !b.razorpay_order_id || !b.razorpay_payment_id || !b.razorpay_signature) {
    return NextResponse.json({ error: "Invalid payment details." }, { status: 400 });
  }
  if (order.razorpay_order_id !== b.razorpay_order_id) {
    return NextResponse.json({ error: "Payment does not match this order." }, { status: 400 });
  }
  if (order.razorpay_payment_id && order.razorpay_payment_id !== b.razorpay_payment_id) {
    return NextResponse.json({ error: "A different payment is already recorded for this order." }, { status: 409 });
  }

  const expected = createHmac("sha256", secret).update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest("hex");
  const a = Buffer.from(expected);
  const c = Buffer.from(b.razorpay_signature);
  if (a.length !== c.length || !timingSafeEqual(a, c)) {
    await updateOrder(order.id, { payment_status: "failed" });
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  if (order.payment_status === "paid" && order.razorpay_payment_id === b.razorpay_payment_id) {
    return NextResponse.json({ ok: true, duplicate: true });
  }
  if (order.payment_status === "paid") return NextResponse.json({ error: "This order has already been paid." }, { status: 409 });
  await updateOrder(order.id, {
    payment_status: "paid",
    razorpay_payment_id: b.razorpay_payment_id,
    status: "confirmed",
    ...(order.payment_method === "cod" ? { dispatch_status: "preorder_confirmed" } : {}),
  });
  return NextResponse.json({ ok: true });
}
