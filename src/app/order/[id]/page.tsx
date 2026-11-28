import type { Metadata } from "next";
import Link from "next/link";
import { getOrder, type OrderStatus } from "@/lib/orders-store";
import { lineDetail, lineTitle, lineUnitPrice } from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import { SHIPPING } from "@/lib/site";
import VKCancelForm from "@/components/VKCancelForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const STEPS: { id: OrderStatus; label: string; note: string }[] = [
  { id: "placed", label: "Order placed", note: "We have your order." },
  { id: "confirmed", label: "Confirmed", note: "Payment received or Cash on Delivery confirmed." },
  { id: "printing", label: "Printing and packing", note: "Personalised calendars wait here for your proof." },
  { id: "shipped", label: "On its way", note: "Handed to the courier." },
  { id: "delivered", label: "Delivered", note: "Hang it up." },
];

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id.toUpperCase());

  if (!order) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 pt-20 md:px-10">
        <h1 className="display text-6xl md:text-8xl">Order not found</h1>
        <p className="mt-6 max-w-md text-xl text-bone-dim">Check the order number, or look it up with your phone number.</p>
        <Link href="/track" className="btn btn-primary mt-8">Track an order</Link>
      </div>
    );
  }

  const current = STEPS.findIndex((s) => s.id === order.status);
  const cancelled = order.status === "cancelled";
  const hasCustom = order.items.some((i) => i.kind === "custom");
  const hasVk = order.items.some((i) => i.kind === "vk-edition");
  const firstName = order.customer.name.split(" ")[0];
  const cod = order.payment_method === "cod";
  const paid = order.payment_status === "paid";
  // Prepaid orders and VK Edition COD bookings are not confirmed until a payment is verified.
  const awaitingPayment = (!cod || hasVk) && !paid;
  const amountDue = cod ? order.booking_amount ?? 0 : order.total;
  const cancellation = order.cancellation && order.cancellation.status !== "rejected" ? order.cancellation : null;
  const cancelledLine = order.items.find((line) => line.key === order.cancellation?.line_key);
  const paymentLine = awaitingPayment
    ? cancelled
      ? "No payment is confirmed for this order. If money was deducted, message us with your order number."
      : cod
        ? `COD booking payment of ${formatINR(amountDue)} is not confirmed.`
        : "Online payment pending. If you were charged, message us with your order number."
    : cancelled
      ? paid ? `Payment of ${formatINR(amountDue)} was received for this order.` : "This order was cancelled."
      : cod
        ? hasVk
          ? cancellation
            ? `COD booking confirmed. ${formatINR(order.booking_amount ?? 0)} booking amount paid. If your cancellation is approved, ${formatINR(cancellation.remaining_cod ?? order.remaining_cod ?? 0)} remains at delivery.`
            : `COD booking confirmed. ${formatINR(order.booking_amount ?? 0)} booking amount paid; ${formatINR(order.remaining_cod ?? 0)} remaining at delivery.`
          : `Cash on Delivery. Pay ${formatINR(order.total)} when it arrives.`
        : "Paid online.";

  return (
    <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pt-14 md:grid-cols-[1.2fr_1fr] md:gap-20 md:px-10 md:pt-20">
      <div>
        <h1 className="display text-[clamp(3.2rem,8vw,7.5rem)]">
          {cancelled ? "Order cancelled" : awaitingPayment ? "Payment pending" : `Thanks, ${firstName}`}
        </h1>
        <p className="mt-6 text-xl text-bone-dim">
          Order <span className="font-semibold text-acid">{order.id}</span>. Keep this number to track your calendars.
        </p>
        {awaitingPayment && !cancelled && (
          <p role="status" className="mt-6 max-w-xl border-l-4 border-fuchsia bg-fuchsia/10 p-4">
            This order is not confirmed because we have not verified your {formatINR(amountDue)} payment. If money was deducted, do not pay again; message us with your order number.
          </p>
        )}
        {hasCustom && !cancelled && (
          <p className="mt-6 max-w-xl border-l-4 border-flame bg-flame/10 p-4">
            Your personalised calendar needs one more step. We will message you on WhatsApp at +91 {order.customer.phone} for photos and a proof before printing.
          </p>
        )}
        {hasVk && !cancelled && <p className="mt-6 max-w-xl border-l-4 border-[#d9b36b] bg-[#d9b36b]/10 p-4">Official launch: 5 December 2026. Pre-orders are scheduled to begin dispatch within 2–3 days after launch. Dispatch is not a delivery date.</p>}

        {!cancelled && (
          <ol className="mt-12 border-l-2 border-bone/20">
            {STEPS.map((s, i) => {
              const done = i <= current;
              return (
                <li key={s.id} className="relative pb-9 pl-8 last:pb-0">
                  <span
                    aria-hidden
                    className={`absolute -left-[11px] top-1 h-5 w-5 rounded-full ${done ? "bg-acid" : "bg-midnight ring-2 ring-bone/30"}`}
                  />
                  <p className={`display-md text-2xl ${done ? "" : "text-bone-dim"}`}>
                    {s.label}
                    {i === current && <span className="sr-only"> (current step)</span>}
                  </p>
                  <p className="text-bone-dim">{s.note}</p>
                  {s.id === "shipped" && order.tracking_number && done && (
                    <p className="mt-1">
                      {order.courier ?? "Courier"}: <span className="font-semibold">{order.tracking_number}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </div>

      <aside className="self-start bg-charcoal p-7">
        <h2 className="display-md text-3xl">Summary</h2>
        <ul className="mt-5 divide-y divide-bone/15">
          {order.items.map((l) => (
            <li key={l.key} className="flex justify-between gap-4 py-3">
              <div>
                <p className="font-semibold">{lineTitle(l)} <span className="text-bone-dim">× {l.qty}</span></p>
                <p className="text-sm text-bone-dim">{lineDetail(l)}</p>
              </div>
              <p>{formatINR(lineUnitPrice(l) * l.qty)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2 border-t border-bone/15 pt-5">
          <div className="flex justify-between"><dt className="text-bone-dim">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-bone-dim">Delivery</dt><dd>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</dd></div>
          {order.cod_fee > 0 && (
            <div className="flex justify-between"><dt className="text-bone-dim">Cash on Delivery fee</dt><dd>{formatINR(order.cod_fee)}</dd></div>
          )}
          <div className="flex justify-between pt-3 text-xl font-semibold"><dt>Total</dt><dd className="text-acid">{formatINR(order.total)}</dd></div>
        </dl>
        <p className="mt-6 text-bone-dim">{paymentLine}</p>
        {hasVk && order.cancellation && <div className="mt-5 border border-bone/15 p-4"><p className="font-semibold">Cancellation {order.cancellation.status.replaceAll("_", " ")}</p><p className="mt-2 text-sm text-bone-dim">{order.cancellation.quantity} calendar(s) · Cancellation charge {formatINR(order.cancellation.charge)} · Refund {formatINR(order.cancellation.refund)}</p>{cancelledLine && <p className="mt-1 text-sm text-bone-dim">{lineDetail(cancelledLine)}</p>}{order.cancellation.payment_confirmed === false && <p className="mt-1 text-sm text-bone-dim">No payment was confirmed when this request was made.</p>}{order.refund_history?.map((r)=><p key={r.id} className="mt-2 text-xs text-bone-dim">Refund {formatINR(r.amount)} · {r.status} · {r.transaction_id ?? "Awaiting transaction confirmation"}</p>)}</div>}
        {hasVk && !order.cancellation && !cancelled && <VKCancelForm orderId={order.id} order={{ payment_method: order.payment_method, payment_status: order.payment_status, items: order.items, total: order.total, booking_amount: order.booking_amount, remaining_cod: order.remaining_cod }} />}
        <p className="mt-4 text-bone-dim">
          Delivering to {order.customer.city}, {order.customer.pincode}. {hasVk ? "Pre-orders are scheduled to begin dispatch within 2–3 days after launch; dispatch does not promise a delivery date." : `Expect it in ${SHIPPING.days} after dispatch.`}
        </p>
        <Link href="/cricketers/vk-journey-edition" className="link mt-6 inline-block">Explore VK Edition</Link>
      </aside>
    </div>
  );
}

