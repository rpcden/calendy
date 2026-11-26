"use client";

import { useEffect, useState } from "react";

const COVERS = ["front", "back"] as const;

export default function VKCoverPreview({ className = "" }: { className?: string }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((value) => (value + 1) % COVERS.length), 4000);
    return () => window.clearInterval(timer);
  }, []);
  return <div className={`relative aspect-[4/4.4] overflow-hidden ${className}`}>
    {COVERS.map((side, index) => <img key={side} src={`/vk-edition/${side}-optimized.webp`} alt={`VK Edition calendar ${side} cover`} className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${active === index ? "opacity-100" : "opacity-0"}`} loading="lazy" aria-hidden={active !== index} />)}
    <svg aria-hidden="true" className="pointer-events-none absolute inset-x-[3%] top-[9%] z-10 h-[5%] w-[94%] drop-shadow-[0_2px_2px_rgba(0,0,0,.8)]" viewBox="0 0 300 24" preserveAspectRatio="none">
      <path d="M2 19 H298" stroke="#e8e1d5" strokeWidth="1.4" />
      {Array.from({ length: 12 }, (_, i) => {
        const x = 12 + i * 25;
        return <path key={i} d={`M${x} 19 C${x-6} 18 ${x-6} 5 ${x} 5 C${x+6} 5 ${x+6} 18 ${x} 19`} fill="none" stroke="#eee7d7" strokeWidth="2" />;
      })}
    </svg>
  </div>;
}
