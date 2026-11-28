import Link from "next/link";
import { getCollection } from "@/lib/collections";
import s from "./home.module.css";

const UPCOMING = ["Anime", "Football", "Cars", "Aesthetic", "Nature", "Custom"];

export default function CollectionsShowcase() {
  const cricket = getCollection("cricketers")!;
  const marvel = getCollection("marvel")!;

  return (
    <section className={`${s.reveal} mx-auto max-w-[1300px] px-5 pb-20 md:px-10 md:pb-28`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-5xl md:text-7xl">Collections</h2>
        <Link href="/collections" className="link font-medium">See all collections →</Link>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-[1.35fr_1fr]">
        <Link href="/collections/cricketers" className="group relative flex min-h-80 flex-col justify-between overflow-hidden p-6 md:p-8" style={{ background: cricket.visual.heroBg }}>
          <span>
            <span className="text-xs font-bold uppercase tracking-[.22em] text-acid">Available now</span>
            <span className="display mt-3 block text-5xl md:text-6xl">{cricket.name}</span>
            <span className="mt-3 block max-w-xs text-bone-dim">VK Edition 2027, The Journey Edition.</span>
          </span>
          <img src="/vk-edition/back.webp" alt="" width={900} height={739} loading="lazy" className="lift ml-auto mt-6 h-auto w-[78%] max-w-sm rotate-2 shadow-2xl shadow-black/60" />
        </Link>
        <Link href="/collections/marvel" className="group relative flex min-h-80 flex-col justify-between overflow-hidden p-6 md:p-8" style={{ background: marvel.visual.heroBg }}>
          <span aria-hidden className={`${s.halftone} absolute inset-0 opacity-60`} />
          <span className="relative text-xs font-bold uppercase tracking-[.22em]" style={{ color: marvel.visual.heroAccent }}>Coming soon</span>
          <span className="relative">
            <span className="display block text-6xl md:text-7xl">{marvel.name}</span>
            <span className="mt-3 block text-sm" style={{ color: marvel.visual.heroMuted }}>{marvel.legalNote}</span>
          </span>
        </Link>
      </div>
      <p className="mt-8 text-sm text-bone-dim">More themes on the way</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {UPCOMING.map((name) => <li key={name} className="rounded-full border border-bone/20 px-4 py-2 text-sm">{name}</li>)}
      </ul>
    </section>
  );
}
