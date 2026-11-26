import Link from "next/link";
import VKCalendarSlideshow from "./VKCalendarSlideshow";
import VKCoverPreview from "./VKCoverPreview";

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden">
      {/* colour field behind the calendars */}
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 w-full bg-plum md:left-[54%] md:w-[46%]"
      />
      <div
        aria-hidden
        className="absolute bottom-0 right-0 h-3 w-full bg-acid md:left-[54%] md:w-[46%]"
      />

      <div
        className={[
          "relative mx-auto grid w-full min-w-0 max-w-[1500px] grid-cols-1",
          "min-h-[calc(100dvh-4rem)] grid-rows-[1fr_auto] items-center gap-4",
          "px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 sm:px-5",
          "md:min-h-0 md:grid-rows-none md:items-start md:gap-6 md:px-8 md:pb-14 md:pt-6",
          "md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center",
          "lg:min-h-[calc(100dvh-5rem)] lg:gap-[clamp(1.25rem,3.5vw,2.75rem)]",
          "lg:px-[clamp(1rem,4vw,2.5rem)] lg:pb-[clamp(2.5rem,10vh,6rem)] lg:pt-[clamp(1.25rem,4vh,1.75rem)]",
        ].join(" ")}
      >
        <div className="relative z-10 order-2 min-w-0 md:order-1 md:pr-[clamp(0rem,2vw,1.75rem)]">
          <h1 className="display text-balance hidden text-[clamp(2.35rem,2rem+5.5vw,10.6rem)] leading-[0.92] md:block lg:leading-[0.9]">
            The Journey Edition.
          </h1>
          <p className="mt-[clamp(1rem,3vh,2rem)] hidden max-w-[42ch] text-[clamp(1.0625rem,0.95rem+0.45vw,1.25rem)] text-bone-dim md:block">
            Introducing VK Edition 2027, a premium cricket-inspired calendar made for the year ahead.
          </p>
          <div
            className={[
              "mx-auto flex w-full max-w-[min(94vw,22rem)] flex-col gap-3",
              "md:mx-0 md:max-w-none md:mt-[clamp(1.25rem,3.5vh,2.25rem)] md:flex-row md:flex-wrap md:gap-4",
            ].join(" ")}
          >
            <Link href="/cricketers/vk-journey-edition" className="btn btn-primary w-full min-w-0 md:w-auto">
              Discover VK Edition
            </Link>
            <Link href="/collections" className="btn btn-ghost w-full min-w-0 md:w-auto">
              Explore collections
            </Link>
          </div>
          <ul className="mt-[clamp(1.25rem,3.5vh,2.5rem)] hidden flex-col gap-1.5 text-[clamp(0.875rem,0.82rem+0.25vw,1rem)] text-bone-dim md:flex lg:flex-row lg:flex-wrap lg:gap-x-8 lg:gap-y-2">
            <li>Official launch · 5 December 2026</li>
            <li>18% pre-order exclusive</li>
            <li>Pre-orders dispatch 2–3 days after launch</li>
          </ul>
        </div>

        <div
          className={[
            "relative order-1 flex w-full min-w-0 items-center justify-center self-stretch",
            "md:order-2 md:block md:mx-0",
          ].join(" ")}
        >
          <div className="relative mx-auto w-full min-w-0 max-w-[min(94vw,calc((100dvh-11rem)/1.487),32.5rem)] pb-[min(12vw,3.25rem)] md:max-w-none md:pb-0">
            <div className="swing relative z-10 mx-auto w-[min(92%,100%)] md:ml-auto md:w-[min(86%,100%)]">
              <VKCalendarSlideshow className="aspect-[1008/1656] w-full drop-shadow-[0_34px_40px_rgba(5,6,24,0.6)]" />
            </div>
            <div className="absolute bottom-[-0.25rem] left-0 z-20 w-[52%] sm:bottom-[-0.5rem] sm:w-[54%] md:-left-10 md:bottom-[-2.5rem] md:w-[58%]">
              <VKCoverPreview className="w-full -rotate-3 drop-shadow-[0_22px_26px_rgba(5,6,24,0.6)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
