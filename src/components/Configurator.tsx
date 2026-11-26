"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CalendarArt from "./CalendarArt";
import { useCart } from "@/lib/cart";
import { THEMES } from "@/lib/themes";
import { SIZES, type Variant } from "@/lib/products";
import { CUSTOM_BASE, SOFT_TOUCH_FEE, customPrice, type CustomConfig } from "@/lib/pricing";
import { MONTHS, formatINR } from "@/lib/format";
import { SALES_ENABLED, SHIPPING, SITE } from "@/lib/site";

export default function Configurator({ initialTheme, initialSize }: { initialTheme: string; initialSize: Variant }) {
  const { add } = useCart();
  const [cfg, setCfg] = useState<CustomConfig>({
    size: initialSize,
    themeId: initialTheme,
    startMonth: 0,
    title: "The Shah Family",
    subtitle: `${SITE.year} at home`,
    finish: "matte",
    notes: "",
  });
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState<string | undefined>();
  const [added, setAdded] = useState(false);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  const set = <K extends keyof CustomConfig>(k: K, v: CustomConfig[K]) => setCfg((c) => ({ ...c, [k]: v }));
  const price = customPrice(cfg);

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhoto(URL.createObjectURL(f));
  }

  function addToCart() {
    if (!SALES_ENABLED) return;
    add({ kind: "custom", config: cfg, qty });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2400);
  }

  const group = "mt-10";
  const legend = "display-md text-2xl";

  if (!SALES_ENABLED) {
    return (
      <main className="relative min-h-[calc(100dvh-5rem)] overflow-hidden bg-midnight px-5 py-16 md:px-10 md:py-24">
        <div aria-hidden className="absolute inset-y-0 right-0 w-full bg-plum md:left-[48%] md:w-[52%]" />
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-acid">A little more time, a lot more you</p>
            <h1 className="display mt-5 text-[clamp(3.5rem,9vw,7rem)] leading-[0.9]">Personalised calendars</h1>
            <p className="mt-6 max-w-lg text-xl text-bone-dim">
              Your photos, your words, your year. We’re getting the custom calendar studio ready.
            </p>
            <span className="mt-8 inline-flex bg-acid px-6 py-3 font-bold uppercase tracking-wide text-midnight">Coming soon</span>
            <p className="mt-5 max-w-md text-sm text-bone-dim">Personalised calendar orders aren’t open yet. Check back soon.</p>
            <Link href="/collections" className="link mt-8 inline-block text-acid">Explore collections →</Link>
          </div>
          <div className="mx-auto w-full max-w-[380px] rotate-2">
            <CalendarArt themeId={cfg.themeId} month={cfg.startMonth} title="Your title here" subtitle="Your words, your colours" className="w-full drop-shadow-[0_32px_40px_rgba(5,6,24,0.55)]" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="mx-auto grid max-w-[1500px] gap-12 px-5 pt-12 md:grid-cols-[1fr_1fr] md:gap-20 md:px-10 md:pt-20">
      <div>
        <h1 className="display text-[clamp(3.5rem,8vw,7.5rem)]">Make your own</h1>
        <p className="mt-6 max-w-lg text-xl text-bone-dim">
          Set it up on the left, check the preview on the right. Photos and a final proof are sorted on WhatsApp after you order.
        </p>

        <fieldset className={group}>
          <legend className={legend}>Size</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["wall", "desk"] as Variant[]).map((v) => (
              <label
                key={v}
                className={`cursor-pointer p-4 transition-colors ${cfg.size === v ? "bg-acid text-midnight" : "bg-bone/10 hover:bg-bone/15"}`}
              >
                <input type="radio" name="size" className="sr-only" checked={cfg.size === v} onChange={() => set("size", v)} />
                <span className="display-md block text-xl">{SIZES[v].label}</span>
                <span className="block text-sm opacity-80">{SIZES[v].mm.split(" (")[0]}</span>
                <span className="mt-1 block font-semibold">{formatINR(CUSTOM_BASE[v])}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={group}>
          <legend className={legend}>Colour story</legend>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {THEMES.map((t) => (
              <label key={t.id} className="cursor-pointer text-center">
                <input type="radio" name="theme" className="sr-only peer" checked={cfg.themeId === t.id} onChange={() => set("themeId", t.id)} />
                <span
                  className="block aspect-square border-4 border-transparent peer-checked:border-acid peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-acid"
                  style={{ background: `linear-gradient(135deg, ${t.art[0]} 50%, ${t.art[1]} 50%)` }}
                />
                <span className="mt-1 block text-sm">{t.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={group}>
          <label htmlFor="title" className={legend}>Cover title</label>
          <input id="title" className="field mt-3" maxLength={26} value={cfg.title} onChange={(e) => set("title", e.target.value)} />
          <label htmlFor="subtitle" className="mt-5 block font-semibold">Line under the title</label>
          <input id="subtitle" className="field mt-2" maxLength={40} value={cfg.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
        </div>

        <div className={group}>
          <label htmlFor="photo" className={legend}>Cover photo (optional)</label>
          <p className="mt-1 text-sm text-bone-dim">Preview only. After ordering, send your photos on WhatsApp for the final print.</p>
          <input id="photo" type="file" accept="image/*" onChange={onPhoto} className="field mt-3 file:mr-4 file:border-0 file:bg-flame file:px-4 file:py-2 file:font-semibold file:text-midnight" />
          {photo && (
            <button type="button" className="link mt-2 text-sm text-bone-dim" onClick={() => setPhoto(undefined)}>
              Remove photo from preview
            </button>
          )}
        </div>

        <div className={group}>
          <label htmlFor="start" className={legend}>First month</label>
          <select id="start" className="field mt-3" value={cfg.startMonth} onChange={(e) => set("startMonth", Number(e.target.value))}>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>{m} {SITE.year}</option>
            ))}
          </select>
        </div>

        <fieldset className={group}>
          <legend className={legend}>Cover finish</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([
              ["matte", "Matte", "Included"],
              ["soft", "Soft-touch", `+${formatINR(SOFT_TOUCH_FEE)}`],
            ] as const).map(([v, label, note]) => (
              <label key={v} className={`cursor-pointer p-4 transition-colors ${cfg.finish === v ? "bg-acid text-midnight" : "bg-bone/10 hover:bg-bone/15"}`}>
                <input type="radio" name="finish" className="sr-only" checked={cfg.finish === v} onChange={() => set("finish", v)} />
                <span className="display-md block text-xl">{label}</span>
                <span className="text-sm opacity-80">{note}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={group}>
          <label htmlFor="notes" className={legend}>Anything we should know?</label>
          <textarea id="notes" rows={3} maxLength={400} className="field mt-3" placeholder="Dates to mark, spellings, gift note" value={cfg.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>

      <div className="md:sticky md:top-28 md:self-start">
        <div className="flex items-center justify-center bg-plum-2 py-12 md:py-16">
          <div className={cfg.size === "desk" ? "w-[82%] max-w-[560px]" : "w-[56%] max-w-[400px]"}>
            <CalendarArt
              themeId={cfg.themeId}
              variant={cfg.size}
              month={cfg.startMonth}
              title={cfg.title}
              subtitle={cfg.subtitle}
              photo={photo}
              className="w-full drop-shadow-[0_30px_34px_rgba(13,16,48,0.55)]"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="display-md text-5xl text-acid">{formatINR(price * qty)}</p>
            <p className="text-sm text-bone-dim">
              {qty > 1 ? `${formatINR(price)} each. ` : ""}Ready in 4 to 5 days, then {SHIPPING.days}.
            </p>
          </div>
          <div className="flex items-center bg-bone/10" role="group" aria-label="Quantity">
            <button type="button" aria-label="Decrease quantity" className="h-12 w-12 text-2xl" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
            <button type="button" aria-label="Increase quantity" className="h-12 w-12 text-2xl" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
          </div>
        </div>

        {!SALES_ENABLED && (
          <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-acid">Personalised calendars coming soon</p>
        )}
        <button
          type="button"
          className="btn btn-primary mt-5 w-full"
          onClick={addToCart}
          disabled={!cfg.title.trim() || !SALES_ENABLED}
        >
          {SALES_ENABLED ? (added ? "Added to cart" : "Add to cart") : "Coming soon"}
        </button>
        {added && (
          <p className="mt-3" role="status">
            <Link href="/cart" className="link text-acid">View cart and check out</Link>
          </p>
        )}
      </div>
    </div>
  );
}
