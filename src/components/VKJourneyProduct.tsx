"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { vkPricing } from "@/lib/pricing";

export default function VKJourneyProduct() {
  const [pricing, setPricing] = useState(() => vkPricing());
  const [size, setSize] = useState<"large" | "small">("large");
  const [finish, setFinish] = useState<"matte" | "glossy">("matte");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  useEffect(() => {
    const timer = window.setInterval(() => setPricing(vkPricing()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const variant = pricing.prices[size];
  const total = variant.price * qty;
  const savings = variant.regular - variant.price;

  function addToCart() {
    add({ kind: "vk-edition", size, finish, qty });
    setAdded(true);
  }

  return (
    <div className="bg-midnight text-bone">
      <section className="relative isolate overflow-hidden border-b border-bone/10 bg-midnight">
        <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-[42%] bg-gradient-to-b from-plum/70 via-midnight-2/40 to-transparent" />
        <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-6 md:px-10 md:py-12">
          <Link href="/collections/cricketers" className="link text-sm text-bone-dim">← Cricketers collection</Link>
          <div className="mt-6 max-w-4xl border-l-4 border-flame pl-4 sm:pl-7">
            <p className="text-xs font-bold uppercase tracking-[.24em] text-acid">Special edition <span className="px-2 text-bone/40">/</span> 2027</p>
            <h1 className="display mt-3 text-[clamp(3rem,10vw,8rem)] leading-[.82]">VK Edition<br/><span className="text-flame">The Journey</span></h1>
            <p className="mt-4 max-w-lg text-base text-bone-dim sm:text-lg">A calendar celebrating cricket, dedication and an extraordinary journey.</p>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="bg-acid px-3 py-2 text-midnight">{pricing.status}</span>
            {pricing.preorder && <span className="border border-flame px-3 py-2 text-flame">18% pre-order exclusive</span>}
            <span className="text-bone-dim">Launch · 5 December 2026</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href="#purchase" className="btn btn-primary">Choose your edition</a>
            <p className="max-w-sm text-sm text-bone-dim">Pre-orders are scheduled to begin dispatch 2–3 days after launch.</p>
          </div>
        </div>
      </section>

      <section id="purchase" className="mx-auto grid max-w-[1300px] scroll-mt-28 gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1fr_.82fr] md:px-10 md:py-16">
        <div className="order-2 md:order-1">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-acid">The edition</p>
          <h2 className="display mt-3 text-4xl md:text-6xl">Keep the journey close.</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-bone-dim">A premium cricket-inspired wall calendar celebrating the moments, focus and commitment behind an extraordinary career. Choose your size and finish below.</p>
          <div className="mt-8 grid gap-5 border-y border-bone/15 py-5 sm:grid-cols-2">
            <div><p className="display-md text-2xl">Large Wall</p><p className="mt-1 text-bone-dim">14 × 11.5 inches</p></div>
            <div><p className="display-md text-2xl">Small Wall</p><p className="mt-1 text-bone-dim">11 × 8.5 inches</p></div>
          </div>
          <div className="mt-6"><p className="font-semibold">Matte or Glossy</p><p className="mt-1 text-sm text-bone-dim">Choose the finish you prefer. Both finishes have the same price.</p></div>
          <div className="mt-8 border-l-4 border-flame bg-flame/10 p-4">
            <p className="font-semibold">Launch & dispatch</p><p className="mt-1 text-sm text-bone-dim">Official launch: 5 December 2026. Pre-orders are scheduled to begin dispatch within 2–3 days after launch. Dispatch is not a delivery date.</p>
          </div>
        </div>

        <aside className="order-1 self-start border-l-4 border-acid bg-charcoal p-5 shadow-xl shadow-black/20 md:order-2 md:sticky md:top-28 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-acid">Reserve your edition</p>
          <div className="mt-5"><p className="mb-2 text-sm font-semibold">Calendar size</p><div className="grid grid-cols-2 gap-2">{(["large","small"] as const).map((value) => <button key={value} type="button" aria-pressed={size===value} onClick={() => setSize(value)} className={`min-h-14 border px-3 py-2 text-left transition-colors ${size===value?"border-acid bg-acid/10":"border-bone/20 hover:border-bone/50"}`}><span className="block font-semibold">{pricing.prices[value].label}</span><span className="text-xs text-bone-dim">{pricing.prices[value].size}</span></button>)}</div></div>
          <div className="mt-5"><p className="mb-2 text-sm font-semibold">Finish</p><div className="grid grid-cols-2 gap-2">{(["matte","glossy"] as const).map((value) => <button key={value} type="button" aria-pressed={finish===value} onClick={() => setFinish(value)} className={`min-h-11 border px-3 capitalize transition-colors ${finish===value?"border-acid text-acid":"border-bone/20 hover:border-bone/50"}`}>{value}</button>)}</div></div>
          <div className="mt-5 flex items-center justify-between"><span className="text-sm font-semibold">Quantity</span><div className="flex items-center border border-bone/20"><button type="button" className="h-11 w-11 text-xl" aria-label="Decrease quantity" onClick={() => setQty((value) => Math.max(1,value-1))}>−</button><span className="w-8 text-center" aria-live="polite">{qty}</span><button type="button" className="h-11 w-11 text-xl" aria-label="Increase quantity" onClick={() => setQty((value) => Math.min(20,value+1))}>+</button></div></div>
          <div className="mt-5 border-y border-bone/15 py-4"><div className="flex justify-between text-sm text-bone-dim"><span>Regular price</span><span className={pricing.preorder?"line-through":""}>{formatINR(variant.regular)}</span></div><div className="mt-1 flex items-end justify-between"><span className="display-md text-5xl text-acid">{formatINR(variant.price)}</span>{pricing.preorder && <span className="bg-flame px-2 py-1 text-xs font-bold text-midnight">18% OFF</span>}</div>{pricing.preorder && <p className="mt-1 text-sm text-bone-dim">You save {formatINR(savings)} per calendar</p>}<p className="mt-2 text-xs text-bone-dim">{qty} × {formatINR(variant.price)} · Total {formatINR(total)}</p></div>
          <p className="mt-4 text-sm text-bone-dim">COD available with ₹500 advance booking per calendar. Prepaid orders pay the full amount now.</p>
          <button type="button" onClick={addToCart} className="btn btn-primary mt-5 w-full">{added ? "Added to cart" : "Add to cart · " + formatINR(total)}</button>
          {added && <Link href="/checkout" className="link mt-3 block text-center text-acid">Continue to checkout →</Link>}
          <p className="mt-3 text-center text-xs text-bone-dim">Secure payment through Razorpay</p>
        </aside>
      </section>

      <section className="border-y border-bone/10 bg-charcoal/70"><div className="mx-auto grid max-w-[1300px] gap-8 px-4 py-9 sm:px-6 md:grid-cols-3 md:px-10"><Info title="Pre-order">Save 18% before launch. The offer ends automatically at midnight IST on 5 December 2026.</Info><Info title="Payment">Prepaid orders pay the complete amount. COD requires ₹500 booking payment for each calendar; the balance is collected at delivery.</Info><Info title="Cancellation">₹150 cancellation charge per calendar. COD cancellation refund: ₹350 per calendar. Prepaid refund: amount paid minus the applicable cancellation charges.</Info></div></section>

      <section className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 md:px-10"><h2 className="display text-4xl md:text-5xl">A few details</h2><div className="mt-5 divide-y divide-bone/15">{[["When will pre-orders dispatch?","Pre-orders are scheduled to begin dispatch within 2–3 days after the official launch on 5 December 2026."],["Are Matte and Glossy different prices?","No. The selected size determines the price; finish does not change it."],["How does COD work?","₹500 per calendar is paid as booking advance. The remaining amount is collected at delivery."],["What is the cancellation charge?","₹150 per cancelled calendar. Cancellation and refund status are recorded with your order."]].map(([question,answer])=><details key={question} className="py-4"><summary className="display-md cursor-pointer text-xl">{question}<span className="float-right text-acid">+</span></summary><p className="mt-2 text-bone-dim">{answer}</p></details>)}</div></section>
    </div>
  );
}

function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="display-md text-2xl text-acid">{title}</h3><p className="mt-3 text-sm leading-relaxed text-bone-dim">{children}</p></div>;
}
