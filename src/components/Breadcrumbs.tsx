"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { COLLECTIONS, getCollection } from "@/lib/collections";
import { getProduct } from "@/lib/products";
import { SITE } from "@/lib/site";

type Crumb = { label: string; href?: string };
const ORIGIN = "https://calendar-store.vercel.app";

function buildCrumbs(pathname: string, query: string): Crumb[] {
  const parts = pathname.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
  if (!parts.length) return [];
  const crumbs: Crumb[] = [{ label: "Home", href: "/" }];
  const add = (label: string, href?: string) => {
    if (crumbs.at(-1)?.label !== label) crumbs.push({ label, href });
  };

  if (parts[0] === "collections") {
    add("Collections", "/collections");
    if (parts[1]) {
      const collection = getCollection(parts[1]);
      if (collection) add(collection.name);
      else add(parts[1].replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  } else if (parts[0] === "product" && parts[1]) {
    const product = getProduct(parts[1]);
    const collection = product?.collectionId ? getCollection(product.collectionId) : undefined;
    add(collection ? collection.name : `${SITE.year} Calendar Collection`, collection ? `/collections/${collection.slug}` : "/shop");
    add(product?.name ?? "Calendar");
  } else {
    const labels: Record<string, string> = {
      shop: "Shop Calendars", cart: "Shopping Cart", checkout: "Checkout", personalise: "Personalised Calendars",
      track: "Track an Order", search: "Search", about: "About Us", contact: "Contact Us",
      faq: "FAQ", shipping: "Shipping Policy", privacy: "Privacy Policy", terms: "Terms and Conditions",
    };
    const first = parts[0];
    add(labels[first] ?? first.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
    if (first === "search") add(query ? `Results for “${query}”` : "Search Results");
    if (parts.length > 1 && first !== "search") add(parts.slice(1).join(" / ").replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()));
  }

  return crumbs;
}

export default function Breadcrumbs() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? searchParams.get("query") ?? "";
  const crumbs = buildCrumbs(pathname, query);
  if (!crumbs.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: `${ORIGIN}${crumb.href ?? pathname}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="border-b border-bone/10 bg-bone/[0.04]">
        <ol className="mx-auto flex max-w-[1500px] items-center gap-2 overflow-hidden whitespace-nowrap px-5 py-3 text-xs text-bone-dim sm:text-sm md:px-10">
          {crumbs.map((crumb, index) => {
            const current = index === crumbs.length - 1;
            return (
              <li key={`${crumb.label}-${index}`} className={`flex min-w-0 items-center gap-2 ${current ? "text-bone" : ""}`}>
                {index > 0 && <span aria-hidden="true" className="shrink-0 text-bone/40">/</span>}
                {current ? (
                  <span aria-current="page" className="max-w-[min(58vw,32rem)] truncate font-medium">{crumb.label}</span>
                ) : (
                  <Link href={crumb.href ?? "/"} className="shrink-0 transition-colors hover:text-bone">{crumb.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
