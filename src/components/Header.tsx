"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/collections", label: "Collections" },
  { href: "/track", label: "Track order" },
  { href: "/#contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-bone/10 bg-midnight/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-5 md:h-20 md:px-10">
        <Link
          href="/"
          className="display-md text-2xl md:text-3xl"
          onClick={() => setOpen(false)}
          aria-label={`${SITE.name} home`}
        >
          {SITE.name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="link font-medium"
              aria-current={pathname === n.href || pathname.startsWith(`${n.href}/`) ? "page" : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="btn btn-primary !px-5 !py-2.5 !text-base"
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            Cart
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-midnight px-1.5 text-sm text-acid">
              {count}
            </span>
          </Link>
          <button
            type="button"
            className="flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`h-0.5 w-6 bg-bone transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-6 bg-bone transition-opacity ${open ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-6 bg-bone transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-bone/10 bg-midnight px-5 pb-6 md:hidden">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="display-md block border-b border-bone/10 py-4 text-4xl"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
