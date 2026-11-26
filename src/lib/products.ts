import { SALES_ENABLED } from "./site";

export type Variant = "wall" | "desk";

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  variant: Variant;
  themeId: string;
  price: number;
  description: string;
  highlights: string[];
  /** Links ready-made calendars to a collections landing page slug. */
  collectionId?: string;
};

export function isProductInStock(_product: Product): boolean {
  return _product.slug === "vk-journey-edition" || SALES_ENABLED;
}

export const SIZES: Record<Variant, { label: string; mm: string; sheets: string; binding: string }> = {
  wall: {
    label: "Wall calendar",
    mm: "297 × 420 mm (A3, opens to 297 × 840 mm)",
    sheets: "12 monthly sheets plus a cover",
    binding: "Twin-wire spiral with a centre hanging hook",
  },
  desk: {
    label: "Desk calendar",
    mm: "210 × 148 mm (A5 landscape)",
    sheets: "12 monthly sheets plus a cover",
    binding: "Wire-bound on a self-standing easel back",
  },
};

// Placeholder catalogue. Swap names, prices and copy for the real range.
export const PRODUCTS: Product[] = [
  // —— VK Edition launch product ——
  {
    slug: "vk-journey-edition",
    name: "VK Edition 2027",
    tagline: "The Journey Edition",
    variant: "wall",
    themeId: "pitch",
    price: 1999,
    collectionId: "cricketers",
    description: "A premium cricket-inspired special edition calendar with Large and Small wall formats and Matte or Glossy finishes.",
    highlights: ["Official launch: 5 December 2026", "18% pre-order pricing before launch", "Original cricket-inspired artwork"],
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductsByCollection(collectionId: string) {
  return PRODUCTS.filter((p) => p.collectionId === collectionId);
}

export function assertCartLineInStock(line: { kind: "ready"; slug: string } | { kind: "custom" } | { kind: "vk-edition" }): string | null {
  if (!SALES_ENABLED) return "Everything is out of stock right now. Check back soon.";
  if (line.kind === "ready") {
    const p = getProduct(line.slug);
    if (!p) return "A calendar in your cart is no longer available.";
    if (!isProductInStock(p)) return `${p.name} is out of stock.`;
  }
  return null;
}
