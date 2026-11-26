import Link from "next/link";
import CalendarArt from "@/components/CalendarArt";
import { getProductsByCollection } from "@/lib/products";
import type { Collection } from "@/lib/collections";

export default function CollectionTeaser({ collection }: { collection: Collection }) {
  const featured = getProductsByCollection(collection.slug)[0];
  const isCricket = collection.slug === "cricketers";
  const collectionHref = `/collections/${collection.slug}`;

  return (
    <article
      className="relative overflow-hidden"
      style={{ background: collection.visual.cardBg }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[var(--grain)]"
        style={{
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ["--grain" as any]: collection.visual.grainOpacity,
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)",
        }}
      />

      <div
        className={[
          "relative grid min-h-[min(92vw,28rem)] grid-cols-1 gap-6 p-6 sm:p-8",
          isCricket ? "md:grid-cols-[1fr_1.1fr] md:items-end" : "md:grid-cols-[1.1fr_1fr] md:items-center",
        ].join(" ")}
      >
        <div className={isCricket ? "md:order-1" : "md:order-2"}>
          <p
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: collection.visual.heroMuted }}
          >
            {collection.eyebrow}
          </p>
          <h2
            className="display mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.92]"
            style={{ color: collection.visual.heroInk }}
          >
            {collection.name}
          </h2>
          <p className="mt-3 max-w-sm text-lg" style={{ color: collection.visual.heroMuted }}>
            {collection.teaserLine}
          </p>
          <p className="mt-4 max-w-md text-base leading-relaxed" style={{ color: collection.visual.heroInk, opacity: 0.88 }}>
            {collection.description}
          </p>
          <Link
            href={collectionHref}
            className={[
              "btn mt-6 w-full sm:w-auto",
              isCricket ? "btn-primary" : "",
            ].join(" ")}
            style={
              isCricket
                ? undefined
                : {
                    background: collection.visual.accent,
                    color: "#0d1030",
                  }
            }
          >
            {collection.exploreLabel}
          </Link>
        </div>

        <div
          className={[
            "relative flex items-center justify-center",
            isCricket ? "md:order-2" : "md:order-1",
          ].join(" ")}
        >
          {isCricket ? (
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 top-[35%] skew-y-[-4deg]"
              style={{
                background: `linear-gradient(180deg, transparent, ${collection.visual.accent}55)`,
              }}
            />
          ) : (
            <ComicBurstBackground accent={collection.visual.accent} accent2={collection.visual.accent2} />
          )}
          {featured && (
            <div
              className={[
                "relative z-10 w-[min(72vw,16rem)]",
                isCricket ? "-rotate-2" : "rotate-1",
              ].join(" ")}
            >
              <CalendarArt
                themeId={featured.themeId}
                variant={featured.variant}
                month={isCricket ? 6 : 3}
                className="w-full drop-shadow-[0_24px_32px_rgba(5,6,24,0.55)]"
              />
            </div>
          )}
          {!featured && !isCricket && (
            <div className="relative z-10 w-[min(72vw,16rem)] rotate-2 drop-shadow-[0_24px_32px_rgba(5,6,24,0.6)]">
              <CalendarArt
                themeId="powercore"
                variant="wall"
                month={3}
                className="w-full"
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function ComicBurstBackground({ accent, accent2 }: { accent: string; accent2: string }) {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 400 360"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="halftone" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" fill={accent} opacity="0.35" />
        </pattern>
      </defs>
      <rect width="400" height="360" fill="url(#halftone)" />
      {Array.from({ length: 12 }, (_, i) => (
        <line
          key={i}
          x1="200"
          y1="180"
          x2={200 + Math.cos(i * 0.52) * 280}
          y2={180 + Math.sin(i * 0.52) * 280}
          stroke={i % 2 ? accent : accent2}
          strokeWidth="2"
          opacity="0.25"
        />
      ))}
      <polygon points="200,40 230,120 200,100 170,120" fill={accent2} opacity="0.9" />
    </svg>
  );
}
