"use client";

import { formatINR } from "@/lib/format";

export default function VKCancelForm({ orderId, quantity, paid, perCalendar }: { orderId: string; quantity: number; paid: number; perCalendar: number }) {
  return <form className="mt-6 border border-bone/15 p-4" onSubmit={async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const count = Number(form.get("quantity"));
    const charge = count * perCalendar;
    const refund = Math.max(0, paid - charge);
    if (!window.confirm(`Cancellation charge: ${formatINR(charge)}. Estimated refund: ${formatINR(refund)}. Submit cancellation request?`)) return;
    const response = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity: count }) });
    if (response.ok) window.location.reload();
  }}>
    <label className="block text-sm font-semibold" htmlFor="cancel-quantity">Request cancellation</label>
    <select id="cancel-quantity" name="quantity" className="field mt-2" defaultValue="1">{Array.from({length:quantity},(_,i)=><option key={i+1} value={i+1}>{i+1} calendar{i ? "s" : ""}</option>)}</select>
    <p className="mt-2 text-xs text-bone-dim">₹{perCalendar} cancellation charge per calendar. The refund estimate is shown for confirmation.</p>
    <button className="btn btn-ghost mt-3 !px-4 !py-2" type="submit">Review and request cancellation</button>
  </form>;
}
