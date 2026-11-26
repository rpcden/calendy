import { SHIPPING } from "./site";
import { getProduct, SIZES, type Variant } from "./products";
import { getTheme } from "./themes";
import { MONTHS } from "./format";

export type CustomConfig = {
  size: Variant;
  themeId: string;
  startMonth: number; // 0-11
  title: string;
  subtitle: string;
  finish: "matte" | "soft";
  notes: string;
};

export type CartLine =
  | { key: string; kind: "ready"; slug: string; qty: number }
  | { key: string; kind: "vk-edition"; size: "large" | "small"; finish: "matte" | "glossy"; qty: number; unit_price?: number; regular_price?: number }
  | { key: string; kind: "custom"; config: CustomConfig; qty: number };

export const VK_LAUNCH_UTC = "2026-12-04T18:30:00.000Z";
export const VK_BOOKING_PER_CALENDAR = 500;
export const VK_CANCELLATION_PER_CALENDAR = 150;
export const VK_VARIANTS = {
  large: { label: "Large Wall", size: "14 × 11.5 inches", regular: 1999 },
  small: { label: "Small Wall", size: "11 × 8.5 inches", regular: 1499 },
} as const;

export function vkPricing(now = new Date()) {
  const preorder = now.getTime() < Date.parse(VK_LAUNCH_UTC);
  const prices = Object.fromEntries(Object.entries(VK_VARIANTS).map(([key, variant]) => [
    key,
    { ...variant, price: preorder ? Math.round(variant.regular * 0.82) : variant.regular,
      discount: preorder ? variant.regular - Math.round(variant.regular * 0.82) : 0 },
  ])) as Record<"large" | "small", (typeof VK_VARIANTS)["large"] & { price: number; discount: number }>;
  return { preorder, status: preorder ? "PRE-ORDER OPEN" : "OFFICIALLY LAUNCHED", prices };
}

export function vkUnitPrice(line: Extract<CartLine, { kind: "vk-edition" }>, now = new Date()) {
  return vkPricing(now).prices[line.size].price;
}

export const CUSTOM_BASE: Record<Variant, number> = { wall: 1299, desk: 899 };
export const SOFT_TOUCH_FEE = 150;

export function customPrice(c: CustomConfig) {
  return CUSTOM_BASE[c.size] + (c.finish === "soft" ? SOFT_TOUCH_FEE : 0);
}

export function lineUnitPrice(line: CartLine): number {
  if (line.kind === "ready") return getProduct(line.slug)?.price ?? 0;
  if (line.kind === "vk-edition") return line.unit_price ?? vkUnitPrice(line);
  return customPrice(line.config);
}

export function lineTitle(line: CartLine): string {
  if (line.kind === "ready") return getProduct(line.slug)?.name ?? "Calendar";
  if (line.kind === "vk-edition") return "VK Edition 2027 – The Journey Edition";
  return line.config.title.trim() || "Personalised calendar";
}

export function lineDetail(line: CartLine): string {
  if (line.kind === "ready") {
    const p = getProduct(line.slug);
    return p ? SIZES[p.variant].label : "";
  }
  if (line.kind === "vk-edition") {
    const v = VK_VARIANTS[line.size];
    return `${v.label} · ${v.size} · ${line.finish === "matte" ? "Matte" : "Glossy"}`;
  }
  const c = line.config;
  return [
    `Personalised ${SIZES[c.size].label.toLowerCase()}`,
    getTheme(c.themeId).name,
    `Starts ${MONTHS[c.startMonth]}`,
    c.finish === "soft" ? "Soft-touch cover" : "Matte cover",
  ].join(", ");
}

export function lineThemeId(line: CartLine): string {
  return line.kind === "ready" ? getProduct(line.slug)?.themeId ?? "tidal" : line.kind === "vk-edition" ? "pitch" : line.config.themeId;
}

export function lineVariant(line: CartLine): Variant {
  return line.kind === "ready" ? getProduct(line.slug)?.variant ?? "wall" : line.kind === "vk-edition" ? "wall" : line.config.size;
}

export function totals(lines: CartLine[], payment: "online" | "cod" = "online") {
  const subtotal = lines.reduce((s, l) => s + lineUnitPrice(l) * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= SHIPPING.freeAbove ? 0 : SHIPPING.flat;
  const vkQty = lines.reduce((sum, line) => sum + (line.kind === "vk-edition" ? line.qty : 0), 0);
  const hasVk = vkQty > 0;
  const codFee = payment === "cod" && subtotal > 0 && !hasVk ? SHIPPING.codFee : 0;
  const bookingAmount = payment === "cod" && hasVk ? vkQty * VK_BOOKING_PER_CALENDAR : 0;
  const total = subtotal + shipping + codFee;
  return { subtotal, shipping, codFee, total, bookingAmount, remainingCod: hasVk && payment === "cod" ? total - bookingAmount : 0 };
}
