"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { totals, vkPricing, VK_BOOKING_PER_CALENDAR, VK_CANCELLATION_PER_CALENDAR, VK_LAUNCH_UTC } from "@/lib/pricing";
import { SHIPPING } from "@/lib/site";
import VKGallery from "./vk/VKGallery";
import s from "./vk/vk.module.css";

// Career facts only. Each image is a calendar page, captioned by its month.
const CHAPTERS = [
  { year: "2008", title: "The beginning", text: "He captained India to the Under-19 World Cup title, and made his ODI debut against Sri Lanka that August.", page: "jan", month: "January" },
  { year: "2011", title: "World champion", text: "He was part of India’s World Cup winning side, and made his Test debut the same year.", page: "mar", month: "March" },
  { year: "2023", title: "Century number 50", text: "At a home World Cup, he reached his 50th ODI century and passed Sachin Tendulkar’s record.", page: "oct", month: "October" },
  { year: "2024", title: "The final that counted", text: "76 in the T20 World Cup final, Player of the Match, and India were champions. He then retired from T20 internationals.", page: "nov", month: "November" },
  { year: "2025", title: "Still collecting moments", text: "A Champions Trophy title with India, and a first IPL title with Royal Challengers Bengaluru.", page: "dec", month: "December" },
];

const SIZE_KEYS = ["large", "small"] as const;
const kicker = "text-xs font-bold uppercase tracking-[.22em] text-acid";
const wrap = "mx-auto max-w-[1300px] px-5 md:px-10";

export default function VKJourneyProduct({ serverNow }: { serverNow: number }) {
  const [now, setNow] = useState(serverNow);
  const [size, setSize] = useState<"large" | "small">("large");
  const [finish, setFinish] = useState<"matte" | "glossy">("matte");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [bar, setBar] = useState(false);
  const { add } = useCart();

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // The mobile buy bar shows only while no other purchase button (or the footer) is on screen.
  useEffect(() => {
    const targets = [...document.querySelectorAll("[data-vk-cta], footer")];
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setBar(visible.size === 0);
    });
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);

  const pricing = vkPricing(new Date(now));
  const { preorder } = pricing;
  const variant = pricing.prices[size];
  const total = variant.price * qty;
  const savings = (variant.regular - variant.price) * qty;
  // Same function the cart, checkout and order API use, so delivery and COD figures match.
  const order = totals([{ key: "preview", kind: "vk-edition", size, finish, qty, unit_price: variant.price }], "cod");

  const left = Math.max(0, Math.floor((Date.parse(VK_LAUNCH_UTC) - now) / 1000));
  const clock = [
    ["Days", Math.floor(left / 86400)], ["Hours", Math.floor(left / 3600) % 24],
    ["Mins", Math.floor(left / 60) % 60], ["Secs", left % 60],
  ] as const;

  function pick<T>(setter: (v: T) => void, value: T) {
    setter(value);
    setAdded(false);
  }

  function addToCart() {
    add({ kind: "vk-edition", size, finish, qty });
    setAdded(true);
  }

  const verb = preorder ? "Pre-order" : "Order";
  const faqs = [
    preorder
      ? ["When will pre-orders dispatch?", "Pre-orders are scheduled to begin dispatch within 2–3 days after the official launch on 5 December 2026. Dispatch is not a delivery date."]
      : ["When did the edition launch?", "The official launch date is 5 December 2026."],
    ["Are Matte and Glossy different prices?", "No. The selected size determines the price; finish does not change it."],
    ["What does delivery cost?", `Delivery is free on orders of ${formatINR(SHIPPING.freeAbove)} or more. Below that it is ${formatINR(SHIPPING.flat)}.`],
    ["How does COD work?", `${formatINR(VK_BOOKING_PER_CALENDAR)} per calendar is paid as booking advance through Razorpay. The remaining amount is collected at delivery.`],
    ["What is the cancellation charge?", `${formatINR(VK_CANCELLATION_PER_CALENDAR)} per cancelled calendar. COD cancellation refund: ${formatINR(VK_BOOKING_PER_CALENDAR - VK_CANCELLATION_PER_CALENDAR)} per calendar. Prepaid refund: amount paid minus the applicable cancellation charges. Cancellation and refund status are recorded with your order.`],
  ];

  return (
    <div className="bg-midnight text-bone">
      {/* Hero */}
      <section className={`${s.stage} relative isolate overflow-hidden`}>
        <span aria-hidden className={`${s.beam} ${s.beamL} -z-10`} />
        <span aria-hidden className={`${s.beam} ${s.beamR} -z-10`} />
        <span aria-hidden className={`${s.number} absolute right-[-.06em] top-24 -z-10 md:top-4 text-[clamp(14rem,48vw,38rem)]`}>18</span>
        <div className={`${wrap} grid items-center gap-x-8 pb-8 pt-5 md:min-h-[calc(100svh-8rem)] md:grid-cols-[.85fr_1.15fr] md:py-10`}>
          <div className="md:col-start-1 md:row-start-1 md:self-end">
            <p className={kicker}>VK Edition 2027{preorder && <span className="inline-block whitespace-pre text-flame"> · 18% off pre-order</span>}</p>
            <h1 className="display mt-2 text-[clamp(3.25rem,15vw,5rem)] md:text-[clamp(4.5rem,8vw,8.5rem)]">The <span className="text-flame">Journey</span></h1>
            <p className="mt-3 hidden max-w-md text-lg text-bone-dim md:block">A calendar celebrating cricket, dedication and an extraordinary journey.</p>
          </div>
          <div className="my-3 md:col-start-2 md:row-span-2 md:row-start-1 md:my-0">
            <div className={s.fan}>
              {([["jan", s.left], ["nov", s.right]] as const).map(([id, pos]) => (
                <span key={id} className={`${s.card} ${pos}`}>
                  <img src={`/vk-edition/${id}.webp`} alt="" width={900} height={1479} className="block h-auto w-full" />
                  <span className={s.binding} style={{ top: "50%" }} />
                </span>
              ))}
              <span className={`${s.card} ${s.front}`}>
                <img src="/vk-edition/front.webp" alt="VK Edition 2027 calendar front cover" width={900} height={739} fetchPriority="high" className="block h-auto w-full" />
                <span className={s.binding} style={{ top: 0 }} />
              </span>
            </div>
          </div>
          <div className="md:col-start-1 md:row-start-2 md:self-start">
            <div className="flex flex-wrap items-baseline gap-x-3 md:mt-6">
              <span className="display-md text-5xl text-acid">{formatINR(pricing.prices[size].price)}</span>
              {preorder && <s className="text-lg text-bone-dim">{formatINR(variant.regular)}</s>}
              <span className="text-sm text-bone-dim">{variant.label}</span>
            </div>
            <a data-vk-cta href="#purchase" className="btn btn-primary mt-3 w-full md:w-auto">{verb} your calendar</a>
            <p className="mt-3 text-center text-sm text-bone-dim md:text-left">{preorder ? "Launches 5 December 2026 · COD available with booking advance" : "Officially launched · COD available with booking advance"}</p>
          </div>
        </div>
      </section>

      {/* Countdown */}
      {preorder && (
        <section aria-label="Pre-order offer countdown" className="bg-acid text-midnight">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-5`}>
            <p><span className="display-md block text-2xl">Pre-order price ends in</span><span className="text-sm">5 December 2026, 12:00 AM IST (the night of 4 December)</span></p>
            <div role="timer" className="grid w-full grid-cols-4 gap-2 sm:w-auto">
              {clock.map(([label, value]) => (
                <div key={label} className="min-w-16 bg-midnight px-2 py-2 text-center text-bone">
                  <span className="display-md block text-3xl tabular-nums">{String(value).padStart(2, "0")}</span>
                  <span className="text-[.65rem] font-bold uppercase tracking-widest text-bone-dim">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery + purchase */}
      <section className={`${wrap} grid gap-12 py-14 md:grid-cols-[1.1fr_.9fr] md:py-20`}>
        <div className="min-w-0 md:sticky md:top-28 md:self-start"><VKGallery /></div>
        <div id="purchase" className="min-w-0 scroll-mt-24 md:scroll-mt-28">
          <p className={kicker}>{pricing.status}</p>
          <h2 className="display mt-3 text-4xl md:text-6xl">Make it yours.</h2>

          <fieldset className="mt-7">
            <legend className="mb-2 font-semibold">1. Size</legend>
            <div className="grid grid-cols-2 gap-3">
              {SIZE_KEYS.map((value) => {
                const v = pricing.prices[value];
                return (
                  <button key={value} type="button" aria-pressed={size === value} onClick={() => pick(setSize, value)}
                    className={`border-2 p-4 text-left transition-colors ${size === value ? "border-acid bg-acid/10" : "border-bone/20 hover:border-bone/50"}`}>
                    <span className="display-md block text-xl">{v.label}</span>
                    <span className="block text-sm text-bone-dim">{v.size}</span>
                    <span className="display-md mt-3 block text-3xl text-acid">{formatINR(v.price)}</span>
                    {preorder && <span className="block text-sm text-bone-dim"><s>{formatINR(v.regular)}</s> · save {formatINR(v.discount)}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="mb-2 font-semibold">2. Finish <span className="font-normal text-bone-dim">(same price)</span></legend>
            <div className="grid grid-cols-2 gap-3">
              {(["matte", "glossy"] as const).map((value) => (
                <button key={value} type="button" aria-pressed={finish === value} onClick={() => pick(setFinish, value)}
                  className={`min-h-12 rounded-full border-2 capitalize transition-colors ${finish === value ? "border-acid bg-acid text-midnight" : "border-bone/20 hover:border-bone/50"}`}>{value}</button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-center justify-between">
            <span className="font-semibold">3. Quantity</span>
            <div className="flex items-center rounded-full border-2 border-bone/20">
              <button type="button" className="h-12 w-12 text-xl" aria-label="Decrease quantity" onClick={() => pick(setQty, Math.max(1, qty - 1))}>−</button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
              <button type="button" className="h-12 w-12 text-xl" aria-label="Increase quantity" onClick={() => pick(setQty, Math.min(20, qty + 1))}>+</button>
            </div>
          </div>

          <div className="mt-6 bg-charcoal p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-bone-dim">{qty} × {formatINR(variant.price)}</dt><dd>{formatINR(total)}</dd></div>
              {preorder && <div className="flex justify-between text-flame"><dt>You save (18% pre-order)</dt><dd>{formatINR(savings)}</dd></div>}
              <div className="flex justify-between"><dt className="text-bone-dim">Delivery</dt><dd>{order.shipping === 0 ? "Free" : formatINR(order.shipping)}</dd></div>
              <div className="flex items-end justify-between border-t border-bone/15 pt-3"><dt className="font-semibold">Total</dt><dd key={order.total} className={`${s.price} display-md text-4xl text-acid`}>{formatINR(order.total)}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-bone-dim">Cash on Delivery: pay {formatINR(order.bookingAmount)} booking advance now and {formatINR(order.remainingCod)} at delivery. Prepaid: pay {formatINR(order.total)} now.</p>
            <div data-vk-cta className="mt-5">
              {added
                ? <Link href="/checkout" className="btn btn-primary w-full">Continue to checkout →</Link>
                : <button type="button" onClick={addToCart} className="btn btn-primary w-full">Add to cart · {formatINR(total)}</button>}
            </div>
            <p role="status" className="mt-3 text-center text-sm text-bone-dim">
              {added ? <>Added to your cart. <button type="button" className="underline" onClick={() => setAdded(false)}>Add more</button></> : "Secure payment through Razorpay"}
            </p>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="overflow-hidden border-t border-bone/10 bg-plum/40 py-16 md:py-24">
        <div className={wrap}>
          <p className={kicker}>The journey</p>
          <h2 className="display mt-3 max-w-3xl text-[clamp(2.75rem,8vw,6.5rem)]">Years of work. <span className="text-flame">Moments you remember.</span></h2>
          <ol className="mt-12 space-y-16 md:space-y-24">
            {CHAPTERS.map((c, i) => (
              <li key={c.year} className={`${s.reveal} grid items-center gap-6 md:grid-cols-2 md:gap-16`}>
                <figure className={`mx-auto w-[72%] max-w-xs ${i % 2 ? "rotate-2 md:order-2" : "-rotate-2"}`}>
                  <span className="relative block shadow-2xl shadow-black/60">
                    <img src={`/vk-edition/${c.page}.webp`} alt={`${c.month} 2027 calendar page`} width={900} height={1479} loading="lazy" className="block h-auto w-full" />
                    <span aria-hidden className={s.binding} style={{ top: "50%" }} />
                  </span>
                  <figcaption className="mt-3 text-center text-xs uppercase tracking-widest text-bone-dim">{c.month} page</figcaption>
                </figure>
                <div>
                  <p className="display text-7xl text-acid md:text-9xl">{c.year}</p>
                  <h3 className="display-md mt-3 text-3xl md:text-4xl">{c.title}</h3>
                  <p className="mt-3 max-w-md text-lg text-bone-dim">{c.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Size comparison, drawn to scale from the listed widths */}
      <section className={`${wrap} ${s.reveal} py-16 md:py-24`}>
        <p className={kicker}>On your wall</p>
        <h2 className="display mt-3 text-4xl md:text-6xl">Pick your presence.</h2>
        <div className="mt-10 bg-charcoal px-4 py-10">
          <div className="mx-auto flex max-w-3xl items-end justify-center gap-4 md:gap-12">
          {SIZE_KEYS.map((value) => (
            <button key={value} type="button" aria-pressed={size === value} onClick={() => pick(setSize, value)} className="min-w-0 text-center" style={{ flex: `${value === "large" ? 14 : 11} 1 0` }}>
              <img src="/vk-edition/front.webp" alt="" loading="lazy" className={`aspect-[14/11.5] w-full object-cover shadow-xl shadow-black/50 outline-2 outline-offset-4 ${value === "small" ? "!aspect-[11/8.5]" : ""} ${size === value ? "outline outline-acid" : ""}`} />
              <span className="display-md mt-4 block text-xl">{pricing.prices[value].label}</span>
              <span className="block text-sm text-bone-dim">{pricing.prices[value].size}</span>
            </button>
          ))}
          </div>
        </div>
        <p className="mt-3 text-sm text-bone-dim">Relative widths are to scale. Tap a size to select it.</p>
      </section>

      {/* Order to dispatch */}
      <section className={`${wrap} ${s.reveal}`}>
        <h2 className="display text-4xl md:text-6xl">{preorder ? "From pre-order to dispatch" : "Order details"}</h2>
        {preorder && (
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[["Today", "Reserve", "Choose size and finish. Pay in full, or pay the COD booking advance."], ["5 December 2026", "Official launch", "The pre-order price ends at midnight IST as 5 December begins."], ["2–3 days after launch", "Dispatch begins", "This is the scheduled dispatch window, not a delivery date."]].map(([when, title, text], i) => (
              <li key={title} className="border-t-4 border-flame bg-charcoal p-5">
                <p className={kicker}>{i + 1} · {when}</p><h3 className="display-md mt-3 text-2xl">{title}</h3><p className="mt-2 text-sm text-bone-dim">{text}</p>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-10 divide-y divide-bone/15 border-y border-bone/15">
          {faqs.map(([question, answer]) => (
            <details key={question} className="py-4">
              <summary className="display-md flex min-h-11 items-center justify-between gap-4 text-xl">{question}<span aria-hidden className="plus text-2xl text-acid">+</span></summary>
              <p className="mt-2 max-w-2xl text-bone-dim">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className={`${wrap} ${s.reveal} pt-20 text-center`}>
        <img src="/vk-edition/back.webp" alt="VK Edition calendar back cover" width={900} height={739} loading="lazy" className="mx-auto w-full max-w-lg shadow-2xl shadow-black/60" />
        <h2 className="display mt-8 text-[clamp(2.75rem,8vw,6rem)]">Hang the journey <span className="text-flame">on your wall.</span></h2>
        <p className="mt-4 text-bone-dim">{variant.label} · <span className="capitalize">{finish}</span> · {formatINR(variant.price)}</p>
        <a data-vk-cta href="#purchase" className="btn btn-primary mt-6 w-full sm:w-auto">{verb} your calendar</a>
        <p className="mt-6"><Link href="/collections/cricketers" className="link text-sm text-bone-dim">← Cricketers collection</Link></p>
      </section>

      {/* Mobile sticky buy bar */}
      <div className={`${s.bar} ${bar ? "" : s.barHidden} fixed inset-x-0 bottom-0 z-40 border-t border-bone/15 bg-midnight/95 px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden`}>
        <div className="flex items-center justify-between gap-3">
          <p className="leading-tight"><span className="display-md text-2xl text-acid">{formatINR(variant.price)}</span>{preorder && <s className="ml-2 text-sm text-bone-dim">{formatINR(variant.regular)}</s>}<span className="block text-xs text-bone-dim">{variant.label} · <span className="capitalize">{finish}</span></span></p>
          {added
            ? <Link href="/checkout" className="btn btn-primary !px-5 !py-3">Checkout →</Link>
            : <a href="#purchase" className="btn btn-primary !px-5 !py-3">{verb} now</a>}
        </div>
      </div>
    </div>
  );
}
