import { SIZES } from "@/lib/products";
import { SHIPPING } from "@/lib/site";
import { formatINR } from "@/lib/format";

// Both outlines share one scale: 1 mm = 0.6 px.
const S = 0.6;

export default function SpecSheet() {
  return (
    <section className="bg-charcoal">
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 py-24 md:grid-cols-[1fr_1.1fr] md:px-10 md:py-32">
        <div>
          <h2 className="display text-5xl md:text-7xl">What arrives at your door</h2>
          <figure className="mt-12" aria-label="Wall and desk calendar sizes drawn to the same scale">
            <svg viewBox="0 0 420 270" className="w-full max-w-[460px]" role="img" aria-label="Size comparison">
              <rect x={10} y={10} width={297 * S * 0.84} height={420 * S * 0.84} fill="none" stroke="#e4ff3a" strokeWidth={2.5} />
              <rect x={10 + 297 * S * 0.84 + 28} y={10 + (420 - 148) * S * 0.84} width={210 * S * 0.84} height={148 * S * 0.84} fill="none" stroke="#ff6a1a" strokeWidth={2.5} />
              <text x={20} y={34} fill="#e4ff3a" fontSize={14} fontWeight={700} fontFamily="var(--font-display)">Wall, A3</text>
              <text x={10 + 297 * S * 0.84 + 38} y={10 + (420 - 148) * S * 0.84 + 24} fill="#ff6a1a" fontSize={14} fontWeight={700} fontFamily="var(--font-display)">Desk, A5</text>
            </svg>
            <figcaption className="mt-3 text-sm text-bone-dim">Drawn to the same scale.</figcaption>
          </figure>
        </div>

        <dl className="self-center divide-y divide-bone/15 border-y border-bone/15">
          {[
            ["Wall size", SIZES.wall.mm],
            ["Desk size", SIZES.desk.mm],
            ["Pages", SIZES.wall.sheets],
            ["Paper", "300 gsm art card, printed in four colours"],
            ["Cover finish", "Matte, or soft-touch for +₹150 on personalised orders"],
            ["Delivery", `${SHIPPING.days}. Free above ${formatINR(SHIPPING.freeAbove)}, otherwise ${formatINR(SHIPPING.flat)}.`],
            ["Payment", `UPI, cards, netbanking or Cash on Delivery (+${formatINR(SHIPPING.codFee)})`],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 py-5 md:grid-cols-[10rem_1fr] md:gap-6">
              <dt className="display-md text-xl text-acid">{k}</dt>
              <dd className="text-bone">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
