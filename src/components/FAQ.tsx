import { SHIPPING } from "@/lib/site";
import { formatINR } from "@/lib/format";
import { VK_BOOKING_PER_CALENDAR, VK_CANCELLATION_PER_CALENDAR, VK_VARIANTS } from "@/lib/pricing";

// Only confirmed terms for the VK Edition. Wording stays true before and after launch.
const ITEMS = [
  {
    q: "Which sizes and finishes are there?",
    a: `${VK_VARIANTS.large.label} (${VK_VARIANTS.large.size}) and ${VK_VARIANTS.small.label} (${VK_VARIANTS.small.size}), each in Matte or Glossy. The finish does not change the price.`,
  },
  {
    q: "When is the launch, and when do pre-orders dispatch?",
    a: "The official launch is 5 December 2026. Pre-orders are scheduled to begin dispatch within 2–3 days after launch. Dispatch is not a delivery date.",
  },
  {
    q: "When does the pre-order price end?",
    a: "The 18% pre-order price ends at midnight IST as 5 December 2026 begins.",
  },
  {
    q: "What does delivery cost?",
    a: `Delivery is free on orders of ${formatINR(SHIPPING.freeAbove)} or more. Below that it is ${formatINR(SHIPPING.flat)}.`,
  },
  {
    q: "Can I pay on delivery?",
    a: `Yes. Pay a ${formatINR(VK_BOOKING_PER_CALENDAR)} booking advance per calendar through Razorpay, and the balance at delivery. You can also pay the full amount online.`,
  },
  {
    q: "Can I cancel an order?",
    a: `You can request cancellation from your order page. The charge is ${formatINR(VK_CANCELLATION_PER_CALENDAR)} per cancelled calendar.`,
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="mx-auto grid max-w-[1500px] gap-12 px-5 py-24 md:grid-cols-[1fr_1.6fr] md:px-10 md:py-32">
      <h2 className="display text-5xl md:text-7xl">Questions people ask first</h2>
      <div className="border-t border-bone/20">
        {ITEMS.map((it) => (
          <details key={it.q} className="group border-b border-bone/20">
            <summary className="flex items-center justify-between gap-6 py-6">
              <span className="display-md text-2xl md:text-3xl">{it.q}</span>
              <span aria-hidden className="plus text-4xl font-light text-flame">+</span>
            </summary>
            <p className="max-w-2xl pb-7 text-bone-dim">{it.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
