"use client";

import { useEffect, useState } from "react";
import { MONTHS } from "@/lib/format";
import s from "./home.module.css";

export const MONTH_PAGES = MONTHS.map((month) => ({ id: month.slice(0, 3).toLowerCase(), month }));

export default function HangingCalendar() {
  const [{ active, previous }, setPage] = useState<{ active: number; previous: number | null }>({ active: 0, previous: null });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setPage(({ active }) => ({ active: (active + 1) % 12, previous: active })), 3200);
    return () => window.clearInterval(timer);
  }, [playing]);

  // The next page is mounted early so it is decoded before it is revealed.
  const upcoming = (active + 1) % 12;
  const image = (index: number, className: string, hidden = false) => (
    <img key={MONTH_PAGES[index].id} src={`/vk-edition/${MONTH_PAGES[index].id}.webp`} width={900} height={1479}
      alt={hidden ? "" : `VK Edition calendar, ${MONTH_PAGES[index].month} 2027`} aria-hidden={hidden}
      fetchPriority={index === 0 ? "high" : "auto"} className={`${s.sheet} ${className}`} />
  );

  return (
    <div className="mx-auto w-[min(70vw,calc((100svh-22rem)*0.6),24rem)] min-w-[10.5rem] md:w-[min(100%,calc((100svh-14rem)*0.6),27rem)]">
      <div className="swing">
        <svg aria-hidden viewBox="0 0 100 24" preserveAspectRatio="none" className={s.hanger}>
          <path d="M0 24 L50 3 L100 24" fill="none" stroke="#e8e1d5" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <circle cx="50" cy="3" r="2.6" fill="#e4ff3a" />
        </svg>
        <div className={s.sheets}>
          {image(upcoming, "opacity-0", true)}
          {image(active, "z-[1]")}
          {previous !== null && <div key={`${previous}-${active}`} className={`${s.sheet} ${s.turning} z-[2]`} aria-hidden>
            <img src={`/vk-edition/${MONTH_PAGES[previous].id}.webp`} alt="" className="h-full w-full" />
          </div>}
          <span aria-hidden className={s.binding} style={{ top: "0" }} />
          <span aria-hidden className={s.binding} style={{ top: "50%" }} />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3 text-sm text-bone-dim">
        <span className="min-w-28 text-right">{MONTH_PAGES[active].month} 2027</span>
        <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause month animation" : "Play month animation"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-bone/25 hover:border-acid">
          <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">{playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2 1l9 5-9 5z" />}</svg>
        </button>
      </div>
    </div>
  );
}
