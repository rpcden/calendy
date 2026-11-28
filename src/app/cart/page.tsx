"use client";

import Link from "next/link";
import CalendarArt from "@/components/CalendarArt";
import { useCart } from "@/lib/cart";
import {
  lineDetail,
  lineThemeId,
  lineTitle,
  lineUnitPrice,
  lineVariant,
  totals,
} from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import { SHIPPING } from "@/lib/site";

export default function CartPage() {
  const { lines, ready, setQty, remove } = useCart();
  const t = totals(lines);
  const toFree = SHIPPING.freeAbove - t.subtotal;

  if (!ready) return <div className="mx-auto max-w-[1500px] px-5 py-24 md:px-10" aria-busy />;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[1500px] px-5 pt-20 md:px-10">
        <h1 className="display text-[clamp(3.5rem,10vw,9rem)]">Your cart is empty</h1>
        <p className="mt-6 max-w-md text-xl text-bone-dim">Your cart is ready for the VK Edition 2027 Journey Edition.</p>
        <div className="mt-8 flex flex-wrap gap-4">
        <Link href="/cricketers/vk-journey-edition" className="btn btn-primary">Explore VK Edition</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pt-14 md:grid-cols-[1.5fr_1fr] md:gap-20 md:px-10 md:pt-20">
      <div>
        <h1 className="display text-[clamp(3.5rem,9vw,8rem)]">Your cart</h1>
        <ul className="mt-10 divide-y divide-bone/15 border-y border-bone/15">
          {lines.map((l) => (
            <li key={l.key} className="grid grid-cols-[88px_1fr] gap-5 py-6 sm:grid-cols-[120px_1fr_auto]">
              <div className="flex items-center justify-center self-start bg-plum-2 p-3">
                {l.kind === "vk-edition" ? (
                  <img src="/vk-edition/front-optimized.webp" alt="VK Edition 2027 front cover" width={640} height={526} className="h-auto w-full" />
                ) : (
                  <CalendarArt
                    themeId={lineThemeId(l)}
                    variant={lineVariant(l)}
                    title={l.kind === "custom" ? l.config.title : undefined}
                    month={l.kind === "custom" ? l.config.startMonth : 0}
                    className="w-full"
                  />
                )}
              </div>
              <div>
                <p className="display-md text-2xl">{lineTitle(l)}</p>
                <p className="text-sm text-bone-dim">{lineDetail(l)}</p>
                <p className="mt-1 text-bone-dim">{formatINR(lineUnitPrice(l))} each</p>
                <div className="mt-4 flex items-center gap-5">
                  <div className="flex items-center bg-bone/10" role="group" aria-label={`Quantity for ${lineTitle(l)}`}>
                    <button type="button" aria-label="Decrease quantity" className="h-10 w-10 text-xl" onClick={() => setQty(l.key, l.qty - 1)}>−</button>
                    <span className="w-9 text-center font-semibold">{l.qty}</span>
                    <button type="button" aria-label="Increase quantity" className="h-10 w-10 text-xl" onClick={() => setQty(l.key, l.qty + 1)}>+</button>
                  </div>
                  <button type="button" className="link text-bone-dim" onClick={() => remove(l.key)}>Remove</button>
                </div>
              </div>
              <p className="display-md col-start-2 text-2xl text-acid sm:col-start-3">{formatINR(lineUnitPrice(l) * l.qty)}</p>
            </li>
          ))}
        </ul>
      </div>

      <aside className="self-start bg-charcoal p-7 md:sticky md:top-28">
        <h2 className="display-md text-3xl">Order summary</h2>
        <dl className="mt-6 space-y-3">
          <div className="flex justify-between"><dt className="text-bone-dim">Subtotal</dt><dd>{formatINR(t.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-bone-dim">Delivery</dt><dd>{t.shipping === 0 ? "Free" : formatINR(t.shipping)}</dd></div>
          <div className="flex justify-between border-t border-bone/15 pt-4 text-xl font-semibold"><dt>Total</dt><dd className="text-acid">{formatINR(t.total)}</dd></div>
        </dl>
        {toFree > 0 && (
          <p className="mt-4 text-sm text-bone-dim">Add {formatINR(toFree)} more for free delivery.</p>
        )}
        <p className="mt-4 text-sm text-bone-dim">Cash on Delivery adds {formatINR(SHIPPING.codFee)} for standard orders. VK Edition COD requires ₹500 booking advance per calendar.</p>
        <Link href="/checkout" className="btn btn-primary mt-6 w-full">Go to checkout</Link>
        <Link href="/cricketers/vk-journey-edition" className="link mt-4 inline-block text-bone-dim">Back to VK Edition</Link>
      </aside>
    </div>
  );
}
