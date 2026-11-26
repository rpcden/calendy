import type { Metadata } from "next";
import CollectionTeaser from "@/components/collections/CollectionTeaser";
import { COLLECTIONS } from "@/lib/collections";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Collections",
  description: `Themed ${SITE.year} calendar collections from ${SITE.name} — Cricketers, Marvel-inspired art and more.`,
};

export default function CollectionsPage() {
  return (
    <div className="relative overflow-hidden bg-midnight">
      <section className="relative border-b border-bone/10 px-4 pb-12 pt-10 sm:px-5 md:px-10 md:pb-16 md:pt-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-plum/40 via-transparent to-plum-2/30"
        />
        <div className="relative mx-auto max-w-[1500px]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-bone-dim">Curated drops</p>
          <h1 className="display mt-4 text-balance text-[clamp(2.75rem,9vw,7.5rem)] leading-[0.9]">
            Collections
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-bone-dim md:text-xl">
            Calendars grouped by mood — each collection has its own artwork, palette and print direction.
            More themes on the way.
          </p>
        </div>
      </section>

      <div className="mx-auto flex max-w-[1500px] flex-col gap-8 px-4 py-10 sm:px-5 md:gap-10 md:px-10 md:py-16">
        {COLLECTIONS.map((collection) => (
          <CollectionTeaser key={collection.slug} collection={collection} />
        ))}
      </div>

      <section className="border-t border-bone/10 bg-charcoal px-4 py-14 sm:px-5 md:px-10">
        <div className="mx-auto max-w-[1500px]">
          <h2 className="display text-3xl md:text-5xl">Coming soon</h2>
          <p className="mt-4 max-w-xl text-bone-dim">
            Anime, football, cars, aesthetic, nature and custom calendar collections — same Calendy print quality,
            new visual worlds.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["Anime", "Football", "Cars", "Aesthetic", "Nature", "Custom"].map((label) => (
              <span key={label} className="rounded-full border border-bone/20 px-4 py-2 text-sm text-bone-dim">
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
