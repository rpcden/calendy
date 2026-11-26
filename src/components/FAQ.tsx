import { SHIPPING } from "@/lib/site";
import { formatINR } from "@/lib/format";

const ITEMS = [
  {
    q: "How long does delivery take?",
    a: `Ready-made calendars dispatch within 2 days. Personalised ones need 4 to 5 days to print first. After dispatch, delivery takes ${SHIPPING.days}.`,
  },
  {
    q: "What does shipping cost?",
    a: `Delivery is free above ${formatINR(SHIPPING.freeAbove)}. Below that it is a flat ${formatINR(SHIPPING.flat)} anywhere in India.`,
  },
  {
    q: "Can I pay on delivery?",
    a: `Yes. Cash on Delivery adds ${formatINR(SHIPPING.codFee)} to the order. You can also pay online by UPI, card or netbanking.`,
  },
  {
    q: "How do I add my own photos or names?",
    a: "Use Personalise to set the cover title, the start month, the colours and the finish. After you order, we message you on WhatsApp to collect photos and confirm a proof before printing.",
  },
  {
    q: "Can I cancel or change an order?",
    a: "Ready-made orders can be cancelled until they dispatch. Personalised orders can be changed until you approve the proof.",
  },
  {
    q: "What if it arrives damaged?",
    a: "Send us a photo within 48 hours of delivery and we will reprint and resend it at no cost.",
  },
  {
    q: "Which month does the calendar start?",
    a: "Ready-made calendars run January to December. Personalised ones can start in any month.",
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
