import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-32 bg-charcoal">
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 py-16 md:grid-cols-[1.4fr_1fr] md:px-10">
        <div>
          <p className="display text-6xl md:text-8xl">{SITE.name}</p>
          <p className="mt-5 max-w-sm text-bone-dim">{SITE.tagline}</p>
        </div>
        <div>
          <p className="display-md text-xl">Explore</p>
          <ul className="mt-4 space-y-2 text-bone-dim">
            <li><Link className="link" href="/cricketers/vk-journey-edition">VK Edition 2027</Link></li>
            <li><Link className="link" href="/collections">Collections</Link></li>
            <li><Link className="link" href="/track">Track an order</Link></li>
            <li><Link className="link" href="/#faq">Questions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-bone/10 px-5 py-6 text-sm text-bone-dim md:px-10">
        <div className="mx-auto flex max-w-[1500px] flex-wrap justify-between gap-3">
          <span>© {SITE.year - 1} {SITE.name}. Rights reserved by DivDev Infotech.</span>
          <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </div>
      </div>
    </footer>
  );
}
