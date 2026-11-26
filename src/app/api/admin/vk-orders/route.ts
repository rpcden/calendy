import { NextResponse } from "next/server";
import { listOrders, updateOrder } from "@/lib/orders-store";

function authorized(req: Request) {
  const expected = process.env.VK_ADMIN_TOKEN;
  return Boolean(expected && req.headers.get("authorization") === `Bearer ${expected}`);
}

export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const orders = await listOrders();
  return NextResponse.json({ orders: orders.filter((order) => order.items.some((line) => line.kind === "vk-edition")) });
}

export async function PATCH(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (typeof body.id !== "string") return NextResponse.json({ error: "Order id is required." }, { status: 400 });
  const orders = await listOrders();
  const order = orders.find((entry) => entry.id === body.id && entry.items.some((line) => line.kind === "vk-edition"));
  if (!order) return NextResponse.json({ error: "VK Edition order not found." }, { status: 404 });
  const patch: Record<string, unknown> = {};
  const fulfilment = ["preorder_confirmed","processing","ready_to_dispatch","dispatched","delivered","cancelled"];
  if (typeof body.dispatch_status === "string" && fulfilment.includes(body.dispatch_status)) patch.dispatch_status = body.dispatch_status;
  const refundStatuses = ["requested","approved","refund_processing","refunded","rejected"];
  if (body.cancellation && typeof body.cancellation === "object" && refundStatuses.includes(body.cancellation.status)) {
    const current = order.cancellation;
    if (!current) return NextResponse.json({ error: "No cancellation request exists." }, { status: 409 });
    const status = body.cancellation.status;
    patch.cancellation = { ...current, status };
    if (status === "refunded") {
      if (typeof body.refund_transaction_id !== "string" || !body.refund_transaction_id.trim()) return NextResponse.json({ error: "A confirmed refund transaction id is required." }, { status: 400 });
      patch.refund_history = [...(order.refund_history ?? []), { id: crypto.randomUUID(), amount: current.refund, status: "refunded", transaction_id: body.refund_transaction_id.trim(), created_at: new Date().toISOString() }];
    }
  }
  await updateOrder(order.id, patch as never);
  return NextResponse.json({ ok: true });
}
