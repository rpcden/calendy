"use client";

import { useEffect, useState } from "react";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

export default function VKCalendarSlideshow({ className = "" }: { className?: string }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;
    const timer = window.setInterval(() => setActive((month) => (month + 1) % MONTHS.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      {MONTHS.map((month, index) => (
        <img
          key={month}
          src={`/vk-edition/${month}.webp`}
          alt={`VK Edition 2027 calendar page for ${month}`}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${index === active ? "opacity-100" : "opacity-0"}`}
          loading={index === 0 ? "eager" : "lazy"}
          fetchPriority={index === 0 ? "high" : "auto"}
          aria-hidden={index !== active}
        />
      ))}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-1.5 -translate-y-1/2 border-y border-white/70 bg-gradient-to-b from-[#ece6d8] via-[#77766f] to-[#e8e1d5] shadow-[0_2px_4px_rgba(0,0,0,.65)]">
        <div className="absolute inset-x-1 -top-[0.4rem] flex justify-between">
          {Array.from({ length: 12 }, (_, index) => (
            <span key={index} className="h-3 w-1.5 rounded-t-full border border-bone/90 bg-transparent shadow-[0_1px_2px_rgba(0,0,0,.7)]" />
          ))}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">{MONTHS[active].toUpperCase()} 2027</span>
    </div>
  );
}
