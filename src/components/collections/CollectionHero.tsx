import Link from "next/link";
import CalendarArt from "@/components/CalendarArt";
import { getProductsByCollection } from "@/lib/products";
import type { Collection } from "@/lib/collections";

export default function CollectionHero({ collection }: { collection: Collection }) {
  const products = getProductsByCollection(collection.slug);
  const heroProduct = products.find((p) => p.variant === "wall") ?? products[0];
  const deskProduct = products.find((p) => p.variant === "desk" && p.slug !== heroProduct?.slug);

  const isCricket = collection.slug === "cricketers";

  return (
    <header className="relative overflow-hidden" style={{ background: collection.visual.heroBg }}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          opacity: collection.visual.grainOpacity,
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.08), transparent 45%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.05), transparent 40%)",
        }}
      />

      <div className="relative mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-8 px-4 py-12 sm:px-5 md:grid-cols-2 md:gap-12 md:px-10 md:py-16 lg:py-20">
        <div>
          <Link href="/collections" className="link text-sm" style={{ color: collection.visual.heroMuted }}>
            ← All collections
          </Link>
          <p
            className="mt-6 text-xs font-bold uppercase tracking-[0.22em]"
            style={{ color: collection.visual.heroAccent }}
          >
            {collection.eyebrow}
          </p>
          <h1
            className="display mt-3 text-balance text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.9]"
            style={{ color: collection.visual.heroInk }}
          >
            {collection.headline}
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed" style={{ color: collection.visual.heroMuted }}>
            {collection.longDescription}
          </p>
          <p className="mt-4 text-sm" style={{ color: collection.visual.heroMuted, opacity: 0.85 }}>
            {collection.legalNote}
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[min(94vw,22rem)] md:max-w-none">
          {isCricket && (
            <div
              aria-hidden
              className="absolute -left-4 bottom-8 top-12 w-[88%] skew-y-[-5deg] rounded-sm"
              style={{ background: `linear-gradient(135deg, ${collection.visual.accent}88, transparent)` }}
            />
          )}
          {!isCricket && (
            <svg aria-hidden className="absolute -inset-6 h-[110%] w-[110%]" viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="90" fill="none" stroke={collection.visual.accent} strokeWidth="1" opacity="0.35" />
              <circle cx="100" cy="100" r="70" fill="none" stroke={collection.visual.accent2} strokeWidth="1.2" opacity="0.5" />
            </svg>
          )}
          {heroProduct && (
            <div className="relative z-10 mx-auto w-[min(92%,100%)]">
              <CalendarArt
                themeId={heroProduct.themeId}
                variant={heroProduct.variant}
                month={0}
                className="w-full drop-shadow-[0_30px_40px_rgba(5,6,24,0.55)]"
              />
            </div>
          )}
          {deskProduct && (
            <div className="absolute -bottom-4 left-0 z-20 w-[52%] max-md:-bottom-2 md:-bottom-8 md:-left-6">
              <CalendarArt
                themeId={deskProduct.themeId}
                variant="desk"
                month={4}
                className="w-full -rotate-3 drop-shadow-[0_18px_24px_rgba(5,6,24,0.5)]"
              />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}