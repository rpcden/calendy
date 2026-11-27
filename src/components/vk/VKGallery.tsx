"use client";

import { useRef, useState } from "react";
import { MONTHS } from "@/lib/format";
import s from "./vk.module.css";

export const VK_PAGES = [
  { id: "front", label: "Front cover", w: 900, h: 739 },
  ...MONTHS.map((month) => ({ id: month.slice(0, 3).toLowerCase(), label: `${month} 2027`, w: 900, h: 1479 })),
  { id: "back", label: "Back cover", w: 900, h: 739 },
];

export default function VKGallery() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const page = VK_PAGES[active];

  function go(index: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(VK_PAGES.length - 1, index));
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: smooth ? "smooth" : "auto" });
  }

  function onScroll() {
    const el = track.current;
    if (!el) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    if (index === active || !VK_PAGES[index]) return;
    setActive(index);
    const strip = thumbs.current;
    const thumb = strip?.children[index] as HTMLElement | undefined;
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - strip.clientWidth / 2 + thumb.clientWidth / 2 });
  }

  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-bone/25 text-xl hover:border-acid disabled:opacity-30";

  return (
    <div role="region" aria-label="Calendar pages" className="min-w-0">
      <div ref={track} onScroll={onScroll} className={`${s.track} bg-plum/50`}>
        {VK_PAGES.map((item, index) => (
          <div key={item.id} className={`${s.slide} flex h-[min(68svh,36rem)] items-center justify-center p-4 md:h-[min(72svh,44rem)]`}>
            <button type="button" onClick={() => zoom.current?.showModal()} aria-label={`Enlarge ${item.label}`} tabIndex={index === active ? 0 : -1}
              className="relative max-h-full max-w-full cursor-zoom-in shadow-2xl shadow-black/60"
              style={{ aspectRatio: `${item.w} / ${item.h}`, height: item.h > item.w ? "100%" : "auto", width: item.h > item.w ? "auto" : "100%" }}>
              <img src={`/vk-edition/${item.id}.webp`} alt={`VK Edition calendar, ${item.label}`} width={item.w} height={item.h}
                loading={index < 2 ? "eager" : "lazy"} className="h-full w-full object-contain" />
              <span aria-hidden className={s.binding} style={{ top: item.h > item.w ? "50%" : "0" }} />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" className={arrow} onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous page">←</button>
        <p className="text-center text-sm" aria-live="polite"><span className="display-md block text-xl">{page.label}</span><span className="text-bone-dim">{active + 1} / {VK_PAGES.length} · Swipe, or tap to enlarge</span></p>
        <button type="button" className={arrow} onClick={() => go(active + 1)} disabled={active === VK_PAGES.length - 1} aria-label="Next page">→</button>
      </div>
      <div ref={thumbs} className={`${s.track} relative mt-3 !snap-none gap-2 pb-1`}>
        {VK_PAGES.map((item, index) => (
          <button key={item.id} type="button" onClick={() => go(index)} aria-label={`Show ${item.label}`} aria-current={index === active}
            className={`h-20 w-14 shrink-0 border-2 bg-charcoal ${index === active ? "border-acid" : "border-transparent opacity-60 hover:opacity-100"}`}>
            <img src={`/vk-edition/${item.id}.webp`} alt="" loading="lazy" className="h-full w-full object-contain" />
          </button>
        ))}
      </div>
      <dialog ref={zoom} className={s.dialog} aria-label={page.label} onClick={(e) => e.target === e.currentTarget && zoom.current?.close()}>
        <form method="dialog" className="mb-2 flex items-center justify-between gap-6"><span className="font-semibold">{page.label}</span><button className="min-h-11 px-3 text-acid">Close ✕</button></form>
        <img src={`/vk-edition/${page.id}.webp`} alt={`VK Edition calendar, ${page.label}, enlarged`} width={page.w} height={page.h} className="mx-auto max-h-[82dvh] w-auto max-w-full" />
      </dialog>
    </div>
  );
}
