import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionHero from "@/components/collections/CollectionHero";
import CollectionProductGrid from "@/components/collections/CollectionProductGrid";
import { COLLECTIONS, getAllCollectionSlugs, getCollection } from "@/lib/collections";
import { SITE } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllCollectionSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollection(slug);
  return {
    title: c ? `${c.name} collection` : "Collection",
    description: c?.description ?? `Themed calendars from ${SITE.name}`,
  };
}

export default async function CollectionDetailPage({ params }: Params) {
  const { slug } = await params;
  const collection = getCollection(slug);
  if (!collection) notFound();

  const other = COLLECTIONS.filter((c) => c.slug !== slug);

  if (slug === "marvel") {
    return (
      <main className="relative isolate flex min-h-[calc(100svh-5rem)] flex-col justify-center overflow-hidden px-4 py-16 sm:px-5 md:px-10" style={{ background: collection.visual.heroBg }}>
        <div aria-hidden className="absolute inset-0 -z-10 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 50% 45%, rgba(232,40,58,0.35), transparent 32%), radial-gradient(circle at 76% 25%, rgba(47,91,255,0.3), transparent 30%), radial-gradient(circle, rgba(255,255,255,0.18) 1px, transparent 1.5px)", backgroundSize: "auto, auto, 18px 18px" }} />
        <div className="mx-auto w-full max-w-5xl text-center">
          <Link href="/collections" className="link text-sm" style={{ color: collection.visual.heroMuted }}>← All collections</Link>
          <p className="mt-12 text-xs font-bold uppercase tracking-[0.24em]" style={{ color: collection.visual.heroAccent }}>{collection.eyebrow} · In the works</p>
          <h1 className="display mt-5 text-balance text-[clamp(3.5rem,13vw,9rem)] leading-[0.82]" style={{ color: collection.visual.heroInk }}>{collection.name}<br /><span style={{ color: collection.visual.heroAccent }}>coming soon.</span></h1>
          <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed" style={{ color: collection.visual.heroMuted }}>A new collection of bold, comic-inspired calendars is on its way. Stay tuned for the reveal.</p>
          <Link href="/collections/cricketers" className="btn btn-primary mt-9">Explore Cricketers</Link>
          <p className="mt-12 text-xs" style={{ color: collection.visual.heroMuted, opacity: 0.75 }}>{collection.legalNote}</p>
        </div>
      </main>
    );
  }

  return (
    <div style={{ background: collection.visual.pageBg }}>
      <CollectionHero collection={collection} />

      <section className="mx-auto max-w-[1500px] px-4 py-14 sm:px-5 md:px-10 md:py-20">
        <h2
          className="display text-[clamp(2rem,5vw,4rem)]"
          style={{ color: collection.visual.heroInk }}
        >
          Calendars in this collection
        </h2>
        <p className="mt-4 max-w-2xl text-lg" style={{ color: collection.visual.heroMuted }}>
          {collection.description}
        </p>
        <div className="mt-12">
          <CollectionProductGrid collection={collection} />
        </div>
      </section>

      {other.length > 0 && (
        <section className="border-t border-bone/10 px-4 py-14 sm:px-5 md:px-10">
          <div className="mx-auto max-w-[1500px]">
            <p className="text-sm uppercase tracking-widest text-bone-dim">Also explore</p>
            <ul className="mt-4 flex flex-wrap gap-4">
              {other.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/collections/${c.slug}`}
                    className="display-md text-2xl link"
                    style={{ color: c.visual.heroAccent }}
                  >
                    {c.name} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
