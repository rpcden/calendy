"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatINR } from "@/lib/format";
import { vkPricing, VK_BOOKING_PER_CALENDAR, VK_CANCELLATION_PER_CALENDAR, VK_LAUNCH_UTC } from "@/lib/pricing";
import { SHIPPING } from "@/lib/site";
import HangingCalendar, { MONTH_PAGES } from "./HangingCalendar";
import s from "./home.module.css";

const PRODUCT = "/cricketers/vk-journey-edition";
const BUY = `${PRODUCT}#purchase`;
const kicker = "text-xs font-bold uppercase tracking-[.22em] text-acid";
const wrap = "mx-auto max-w-[1300px] px-5 md:px-10";

export default function HomeEdition({ serverNow }: { serverNow: number }) {
  const [now, setNow] = useState(serverNow);
  const [bar, setBar] = useState(false);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // The phone buy bar shows only when no other buy button, the contact form or the footer is on screen.
  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        // A buy button only counts once it is almost fully on screen.
        const shown = e.target.hasAttribute("data-home-cta") ? e.intersectionRatio >= 0.9 : e.isIntersecting;
        if (shown) visible.add(e.target); else visible.delete(e.target);
      });
      setBar(visible.size === 0);
    }, { threshold: [0, 0.9] });
    document.querySelectorAll("[data-home-cta], #contact, footer").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const { preorder, prices } = vkPricing(new Date(now));
  const from = formatINR(Math.min(prices.large.price, prices.small.price));
  const verb = preorder ? "Pre-order" : "Order";
  const left = Math.max(0, Math.floor((Date.parse(VK_LAUNCH_UTC) - now) / 1000));
  const clock = [
    ["Days", Math.floor(left / 86400)], ["Hours", Math.floor(left / 3600) % 24],
    ["Mins", Math.floor(left / 60) % 60], ["Secs", left % 60],
  ] as const;

  function slide(direction: number) {
    const el = rail.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  }

  const arrow = "flex h-12 w-12 items-center justify-center rounded-full border border-bone/25 text-xl hover:border-acid";
  const steps = preorder
    ? [["Today", "Pre-order", "Pick a size and finish. Pay in full, or pay the COD booking advance."], ["5 December 2026", "Official launch", "The pre-order price ends at midnight IST as 5 December begins."], ["2–3 days after launch", "Dispatch begins", "This is the scheduled dispatch window, not a delivery date."]]
    : [];

  return (
    <>
      {/* Hero */}
      <section className={`${s.stage} relative overflow-hidden`}>
        <div className={`${wrap} grid items-center gap-x-10 pb-9 pt-5 md:min-h-[calc(100svh-5rem)] md:grid-cols-[1.1fr_.9fr] md:py-8`}>
          <div className="md:col-start-1 md:row-start-1 md:self-end">
            <p className={kicker}>VK Edition 2027{preorder && <span className="inline-block whitespace-pre text-flame"> · Pre-order open</span>}</p>
            <h1 className="display mt-2 text-[clamp(2.6rem,12.5vw,4.5rem)] md:text-[clamp(4.5rem,8.4vw,9rem)]">The Journey <span className="text-flame">Edition.</span></h1>
            <p className="mt-4 hidden max-w-md text-xl text-bone-dim md:block">A cricket-inspired wall calendar made for the year ahead.</p>
          </div>
          <div className="mt-2 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0">
            <HangingCalendar />
          </div>
          <div className="md:col-start-1 md:row-start-2 md:mt-8 md:self-start">
            <div className="mt-1 flex flex-col gap-3 sm:flex-row md:mt-0">
              <Link data-home-cta href={BUY} className="btn btn-primary">{verb} from {from}</Link>
              <span className="hidden sm:contents"><a href="#months" className="btn btn-ghost">See all 12 months</a></span>
            </div>
            <p className="mt-4 text-center text-sm text-bone-dim md:text-left">
              {preorder ? "18% off until launch · COD available with booking advance" : "Officially launched · COD available with booking advance"}
            </p>
          </div>
        </div>
      </section>

      {/* Countdown */}
      {preorder && (
        <section aria-label="Pre-order offer countdown" className="bg-acid text-midnight">
          <div className={`${wrap} flex flex-wrap items-center justify-between gap-4 py-5`}>
            <p><span className="display-md block text-2xl sm:text-3xl">18% pre-order price ends in</span><span className="text-sm">5 December 2026, 12:00 AM IST (the night of 4 December)</span></p>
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

      {/* Month rail */}
      <section id="months" className="scroll-mt-16 overflow-hidden py-16 md:scroll-mt-20 md:py-24">
        <div className={`${wrap} flex items-end justify-between gap-6`}>
          <div>
            <p className={kicker}>Inside the edition</p>
            <h2 className="display mt-3 text-[clamp(2.75rem,8vw,6.5rem)]">Twelve months. <span className="text-flame">One journey.</span></h2>
          </div>
          <div className="hidden gap-3 md:flex">
            <button type="button" className={arrow} onClick={() => slide(-1)} aria-label="Earlier months">←</button>
            <button type="button" className={arrow} onClick={() => slide(1)} aria-label="Later months">→</button>
          </div>
        </div>
        <div ref={rail} role="region" aria-label="Calendar months" tabIndex={0} className={`${s.rail} mt-8 scroll-px-5 gap-4 px-5 pb-3 pt-3 md:scroll-px-10 md:gap-6 md:px-10`}>
          {MONTH_PAGES.map(({ id, month }) => (
            <Link key={id} href={PRODUCT} className={`${s.tile} relative w-[64vw] max-w-[17rem]`}>
              <span className="relative block shadow-xl shadow-black/50">
                <img src={`/vk-edition/${id}.webp`} alt={`${month} 2027 calendar page`} width={900} height={1479} loading="lazy" className="block h-auto w-full" />
                <span aria-hidden className={s.binding} style={{ top: "50%" }} />
              </span>
              <span className="display-md mt-3 block text-xl">{month}</span>
            </Link>
          ))}
        </div>
        <p className={`${wrap} mt-2 text-sm text-bone-dim md:hidden`}>Swipe to see every month.</p>
      </section>

      {/* Sizes */}
      <section className="border-y border-bone/10 bg-plum/40 py-16 md:py-24">
        <div className={`${wrap} ${s.reveal}`}>
          <p className={kicker}>Two sizes</p>
          <h2 className="display mt-3 text-5xl md:text-7xl">Choose your wall.</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {(["large", "small"] as const).map((key) => {
              const v = prices[key];
              return (
                <Link key={key} href={BUY} className="group flex flex-col bg-charcoal p-5 sm:p-7">
                  <span className="flex min-h-56 flex-1 items-center justify-center sm:min-h-80">
                    <img src="/vk-edition/front.webp" alt={`${v.label} front cover`} width={900} height={739} loading="lazy"
                      className={`lift h-auto shadow-2xl shadow-black/60 ${key === "large" ? "w-[92%]" : "w-[72.3%]"}`} />
                  </span>
                  <span className="mt-6 flex flex-wrap items-end justify-between gap-3">
                    <span><span className="display-md block text-3xl">{v.label}</span><span className="text-bone-dim">{v.size}</span></span>
                    <span className="text-right"><span className="display-md block text-4xl text-acid">{formatINR(v.price)}</span>{preorder && <span className="text-sm text-bone-dim"><s>{formatINR(v.regular)}</s> · save {formatINR(v.discount)}</span>}</span>
                  </span>
                </Link>
              );
            })}
          </div>
          <div className="mt-8 flex flex-col items-center gap-3">
            <Link data-home-cta href={BUY} className="btn btn-primary w-full sm:w-auto">Choose size and finish</Link>
            <p className="text-sm text-bone-dim">Matte or Glossy, same price. Relative widths shown to scale.</p>
          </div>
        </div>
      </section>

      {/* Ordering */}
      <section className={`${wrap} ${s.reveal} py-16 md:py-24`}>
        <h2 className="display text-5xl md:text-7xl">{preorder ? "From pre-order to dispatch." : "Ordering, made clear."}</h2>
        {preorder && (
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map(([when, title, text], i) => (
              <li key={title} className="border-t-4 border-flame bg-charcoal p-5">
                <p className={kicker}>{i + 1} · {when}</p><h3 className="display-md mt-3 text-2xl">{title}</h3><p className="mt-2 text-sm text-bone-dim">{text}</p>
              </li>
            ))}
          </ol>
        )}
        <dl className="mt-8 grid gap-6 border-y border-bone/15 py-7 md:grid-cols-3">
          {[
            ["Payment", `Pay in full online through Razorpay, or choose Cash on Delivery with a ${formatINR(VK_BOOKING_PER_CALENDAR)} booking advance per calendar.`],
            ["Delivery charge", `Free on orders of ${formatINR(SHIPPING.freeAbove)} or more. Below that, ${formatINR(SHIPPING.flat)}.`],
            ["Cancellation", `${formatINR(VK_CANCELLATION_PER_CALENDAR)} charge per cancelled calendar.`],
          ].map(([term, text]) => (
            <div key={term}><dt className="display-md text-xl text-acid">{term}</dt><dd className="mt-2 text-bone-dim">{text}</dd></div>
          ))}
        </dl>
      </section>

      {/* Phone buy bar */}
      <div data-home-bar className={`${s.bar} ${bar ? "" : s.barHidden} fixed inset-x-0 bottom-0 z-40 border-t border-bone/15 bg-midnight/95 px-4 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden`}>
        <div className="flex items-center justify-between gap-3">
          <p className="leading-tight"><span className="display-md text-xl">VK Edition 2027</span><span className="block text-sm text-bone-dim">From <span className="text-acid">{from}</span></span></p>
          <Link href={BUY} className="btn btn-primary !px-5 !py-3">{verb} now</Link>
        </div>
      </div>
    </>
  );
}
