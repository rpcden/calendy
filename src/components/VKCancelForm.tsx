"use client";

import { useState } from "react";
import { quoteCancellation, vkLines, type CancellableOrder } from "@/lib/cancellation";
import { formatINR } from "@/lib/format";
import { VK_CANCELLATION_PER_CALENDAR, VK_VARIANTS } from "@/lib/pricing";

export default function VKCancelForm({ orderId, order }: { orderId: string; order: CancellableOrder }) {
  const [error, setError] = useState("");
  const lines = vkLines(order.items);
  const total = lines.reduce((sum, line) => sum + line.qty, 0);
  const mixed = lines.length > 1;
  const confirmed = order.payment_status === "paid";
  const everything = { value: `|${total}`, label: total === 1 ? "1 calendar" : `All ${total} calendars` };
  // Each value is "lineKey|quantity". An empty line key with the full quantity means every calendar.
  const options = !confirmed ? [everything] : lines.flatMap((line) => Array.from({ length: line.qty }, (_, i) => ({
    value: `${line.key}|${i + 1}`,
    label: mixed
      ? `${i + 1} × ${VK_VARIANTS[line.size].label}, ${line.finish === "matte" ? "Matte" : "Glossy"}`
      : `${i + 1} calendar${i ? "s" : ""}`,
  })));
  if (confirmed && mixed) options.push(everything);

  return <form className="mt-6 border border-bone/15 p-4" onSubmit={async (event) => {
    event.preventDefault();
    setError("");
    const [lineKey, count] = String(new FormData(event.currentTarget).get("selection")).split("|");
    const quote = quoteCancellation(order, Number(count), lineKey || undefined);
    if ("error" in quote) return setError(quote.error ?? "");
    const message = quote.paymentConfirmed
      ? `Cancellation charge: ${formatINR(quote.charge)}. Estimated refund: ${formatINR(quote.refund)}.${order.payment_method === "cod" && !quote.wholeOrder ? ` Balance at delivery if approved: ${formatINR(quote.remainingCod)}.` : ""}`
      : "No payment is confirmed on this order, so there is no charge and no refund. If money was deducted, message us.";
    if (!window.confirm(`${message} Submit cancellation request?`)) return;
    const response = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity: quote.quantity, lineKey: lineKey || undefined }) }).catch(() => null);
    if (response?.ok) return window.location.reload();
    const data = await response?.json().catch(() => null);
    setError(data?.error || "Could not submit the request. Please try again.");
  }}>
    <label className="block text-sm font-semibold" htmlFor="cancel-selection">Request cancellation</label>
    <select id="cancel-selection" name="selection" className="field mt-2">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
    <p className="mt-2 text-xs text-bone-dim">{confirmed ? `${formatINR(VK_CANCELLATION_PER_CALENDAR)} cancellation charge per calendar. The refund estimate is shown for confirmation.` : "No payment is confirmed on this order yet."}</p>
    {error && <p role="alert" className="mt-3 border-l-4 border-fuchsia bg-fuchsia/10 p-3 text-sm">{error}</p>}
    <button className="btn btn-ghost mt-3 !px-4 !py-2" type="submit">Review and request cancellation</button>
  </form>;
}
