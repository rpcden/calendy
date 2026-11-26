import { NextResponse } from "next/server";
import { getOrder } from "@/lib/orders-store";

// Confirms an order id and the last 4 digits of the phone number before showing tracking.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = (url.searchParams.get("id") ?? "").trim().toUpperCase();
  const last4 = (url.searchParams.get("phone") ?? "").trim();
  const order = await getOrder(id);
  if (!order || !/^\d{4}$/.test(last4) || !order.customer.phone.endsWith(last4)) {
    return NextResponse.json({ error: "We could not find an order with those details." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, id: order.id });
}
