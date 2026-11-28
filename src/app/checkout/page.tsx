"use client";

import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { lineDetail, lineTitle, lineUnitPrice, totals } from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import { SHIPPING } from "@/lib/site";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

type Method = "online" | "cod";

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, ready, clear } = useCart();
  const [method, setMethod] = useState<Method>("online");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  // One saved order per distinct checkout (method, details, cart and total), reused on retry.
  const attempts = useRef(new Map<string, { key: string; id: string | null }>());
  // Set when money may already have moved, to stop a second payment.
  const [paymentHeld, setPaymentHeld] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", address: "", city: "", state: "Gujarat", pincode: "",
  });

  const t = totals(lines, method);
  const codTotals = totals(lines, "cod");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (!ready) return <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-10" aria-busy />;

  if (lines.length === 0 && !orderId) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 pt-20 md:px-10">
        <h1 className="display text-6xl md:text-8xl">Nothing to check out</h1>
        <Link href="/cricketers/vk-journey-edition" className="btn btn-primary mt-8">Explore VK Edition</Link>
      </div>
    );
  }

  async function finish(id: string) {
    clear();
    router.push(`/order/${id}`);
  }

  async function payOnline(id: string) {
    const res = await fetch("/api/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: id }),
    });
    const data = await res.json();
    if (data.alreadyPaid) setPaymentHeld(true);
    if (!res.ok) throw new Error(data.error || "Could not start the payment.");
    if (!window.Razorpay) throw new Error("The payment window did not load. Check your connection and try again.");

    const rzp = new window.Razorpay({
      key: data.key,
      amount: data.amount,
      currency: "INR",
      order_id: data.razorpayOrderId,
      name: "Calendar order",
      prefill: { name: data.name, contact: data.phone, email: data.email },
      theme: { color: "#ff6a1a" },
      modal: {
        ondismiss: () => {
          setBusy(false);
          setError("Payment was not completed. Your order is saved. Press the pay button to try again, or choose the other payment method.");
        },
      },
      handler: async (r: Record<string, string>) => {
        const v = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: id, ...r }),
        }).catch(() => null);
        if (v?.ok) {
          await finish(id);
        } else {
          setBusy(false);
          setPaymentHeld(true);
          setError("We could not verify your payment. Do not pay again. If money was deducted, message us with order " + id + ".");
        }
      },
    });
    rzp.open();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const fingerprint = JSON.stringify([method, form, lines, totals(lines, method).total]);
      let attempt = attempts.current.get(fingerprint);
      if (!attempt) {
        attempt = { key: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, id: null };
        attempts.current.set(fingerprint, attempt);
      }
      // Never start another payment if an earlier attempt on this page has already been paid.
      for (const earlier of attempts.current.values()) {
        if (earlier === attempt || !earlier.id) continue;
        const res = await fetch("/api/razorpay/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: earlier.id, checkOnly: true }),
        });
        if (res.ok || res.status === 503) continue; // 503: online payments are not configured.
        const data = await res.json().catch(() => ({}));
        if (data.alreadyPaid) setPaymentHeld(true);
        throw new Error(data.error || "Could not check your earlier payment attempt. Please try again.");
      }
      if (!attempt.id) {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ customer: form, items: lines, paymentMethod: method, checkoutKey: attempt.key }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not place the order.");
        attempt.id = data.id as string;
      }
      const id = attempt.id;
      setOrderId(id);
      if (method === "cod" && !lines.some((line) => line.kind === "vk-edition")) await finish(id);
      else await payOnline(id);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  const label = "block pb-1 font-semibold";
  const summary = (
    <>
      <h2 className="display-md text-3xl">Your order</h2>
      <ul className="mt-5 divide-y divide-bone/15">
        {lines.map((l) => (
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
        <div className="flex justify-between"><dt className="text-bone-dim">Subtotal</dt><dd>{formatINR(t.subtotal)}</dd></div>
        {lines.some((line) => line.kind === "vk-edition") && <>
          <div className="flex justify-between"><dt className="text-bone-dim">Pre-order discount</dt><dd>{formatINR(lines.reduce((sum,line)=>line.kind === "vk-edition" ? sum + ((line.regular_price ?? (line.size === "large" ? 1999 : 1499)) - lineUnitPrice(line)) * line.qty : sum,0))}</dd></div>
          <div className="flex justify-between"><dt className="text-bone-dim">{method === "cod" ? "Booking amount due now" : "Amount due now"}</dt><dd>{formatINR(method === "cod" ? t.bookingAmount : t.total)}</dd></div>
          {method === "cod" && <div className="flex justify-between font-semibold"><dt>Remaining COD amount</dt><dd>{formatINR(t.remainingCod)}</dd></div>}
          <div className="flex justify-between"><dt className="text-bone-dim">Payment method</dt><dd>{method === "cod" ? "COD + booking advance" : "Prepaid"}</dd></div>
        </>}
        <div className="flex justify-between"><dt className="text-bone-dim">Delivery</dt><dd>{t.shipping === 0 ? "Free" : formatINR(t.shipping)}</dd></div>
        {t.codFee > 0 && (
          <div className="flex justify-between"><dt className="text-bone-dim">Cash on Delivery fee</dt><dd>{formatINR(t.codFee)}</dd></div>
        )}
        <div className="flex justify-between pt-3 text-xl font-semibold"><dt>Total</dt><dd className="text-acid">{formatINR(t.total)}</dd></div>
      </dl>
      <p className="mt-4 text-sm text-bone-dim">{lines.some((line) => line.kind === "vk-edition") ? "Pre-orders begin dispatching within 2–3 days after official launch. Dispatch is not a delivery date." : `Delivered in ${SHIPPING.days}.`}</p>
    </>
  );

  return (
    <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pt-14 md:grid-cols-[1.3fr_1fr] md:gap-20 md:px-10 md:pt-20">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <form onSubmit={submit} noValidate={false}>
        <h1 className="display text-[clamp(3.5rem,9vw,8rem)]">Checkout</h1>

        <h2 className="display-md mt-12 text-3xl">Delivery details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="name" className={label}>Full name</label>
            <input id="name" required autoComplete="name" className="field" value={form.name} onChange={set("name")} />
          </div>
          <div>
            <label htmlFor="phone" className={label}>Mobile number</label>
            <input id="phone" required type="tel" inputMode="numeric" autoComplete="tel" maxLength={13} className="field" value={form.phone} onChange={set("phone")} />
          </div>
          <div>
            <label htmlFor="email" className={label}>Email (optional)</label>
            <input id="email" type="email" autoComplete="email" className="field" value={form.email} onChange={set("email")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="address" className={label}>Address</label>
            <input id="address" required autoComplete="street-address" className="field" placeholder="House number, street, area" value={form.address} onChange={set("address")} />
          </div>
          <div>
            <label htmlFor="city" className={label}>City</label>
            <input id="city" required autoComplete="address-level2" className="field" value={form.city} onChange={set("city")} />
          </div>
          <div>
            <label htmlFor="pincode" className={label}>Pincode</label>
            <input id="pincode" required inputMode="numeric" maxLength={6} autoComplete="postal-code" className="field" value={form.pincode} onChange={set("pincode")} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="state" className={label}>State</label>
            <input id="state" required autoComplete="address-level1" className="field" value={form.state} onChange={set("state")} />
          </div>
        </div>

        <fieldset className="mt-12">
          <legend className="display-md text-3xl">Payment</legend>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {([
              ["online", "Prepaid", "Pay the complete order now through Razorpay"],
              ["cod", "Cash on Delivery", lines.some((line) => line.kind === "vk-edition") ? `Pay ${formatINR(codTotals.bookingAmount)} booking advance now; balance at delivery` : `Pay when it arrives. Adds ${formatINR(SHIPPING.codFee)}`],
            ] as const).map(([v, title, note]) => (
              <label key={v} className={`cursor-pointer p-5 transition-colors ${method === v ? "bg-acid text-midnight" : "bg-bone/10 hover:bg-bone/15"}`}>
                <input type="radio" name="method" className="sr-only" checked={method === v} onChange={() => setMethod(v)} />
                <span className="display-md block text-2xl">{title}</span>
                <span className="text-sm opacity-80">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="mt-6 border-l-4 border-fuchsia bg-fuchsia/10 p-4">{error}</p>
        )}

        <div className="mt-8 bg-charcoal p-5 md:hidden">{summary}</div>

        <button type="submit" className="btn btn-primary mt-8 w-full sm:w-auto" disabled={busy || paymentHeld}>
          {busy ? "Please wait" : method === "cod" && lines.some((line) => line.kind === "vk-edition") ? `Pay booking, ${formatINR(t.bookingAmount)}` : method === "cod" ? `Place order, ${formatINR(t.total)}` : orderId ? `Pay now, ${formatINR(t.total)}` : `Pay ${formatINR(t.total)}`}
        </button>
        <p className="mt-4 text-sm text-bone-dim">
          Payments are handled by Razorpay. We never see or store your card or UPI details.
        </p>
        {lines.some((line) => line.kind === "vk-edition") && <p className="mt-4 border-l-2 border-flame bg-flame/10 p-4 text-sm">Official Launch: 5 December 2026. Pre-orders are scheduled to begin dispatch within 2–3 days after launch.{method === "cod" && <> COD requires ₹500 per calendar as advance; remaining COD amount {formatINR(t.remainingCod)} is collected at delivery.</>}</p>}
      </form>

      <aside className="hidden self-start bg-charcoal p-7 md:sticky md:top-28 md:block">
        {summary}
      </aside>
    </div>
  );
}
