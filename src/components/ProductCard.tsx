import Link from "next/link";
import CalendarArt from "./CalendarArt";
import { getTheme } from "@/lib/themes";
import { SIZES, isProductInStock, type Product } from "@/lib/products";
import { formatINR } from "@/lib/format";
import { vkPricing } from "@/lib/pricing";

export default function ProductCard({
  product,
  priority = false,
  month = 0,
}: {
  product: Product;
  priority?: boolean;
  month?: number;
}) {
  const theme = getTheme(product.themeId);
  const isDesk = product.variant === "desk";
  const inStock = isProductInStock(product);
  const isVk = product.slug === "vk-journey-edition";
  const vkPrice = isVk ? vkPricing().prices.large : null;
  const href = isVk ? "/cricketers/vk-journey-edition" : `/product/${product.slug}`;

  return (
    <Link href={href} className="group block" aria-label={`${product.name}, ${formatINR(vkPrice?.price ?? product.price)}`}>
      <div
        className="relative flex items-center justify-center overflow-hidden"
        style={{ background: theme.panel, aspectRatio: priority ? "4 / 4.6" : "4 / 4.4" }}
      >
        <div className={`lift ${isDesk ? "w-[78%]" : "w-[54%]"}`}>
          <CalendarArt
            themeId={product.themeId}
            variant={product.variant}
            month={month}
            className="w-full drop-shadow-[0_24px_28px_rgba(13,16,48,0.45)]"
          />
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div>
          <h3 className="display-md text-3xl md:text-4xl">{product.name}</h3>
          <p className="mt-1 text-bone-dim">
            {isVk ? "The Journey Edition · Special drop" : `${SIZES[product.variant].label}, ${product.variant === "wall" ? "A3" : "A5"}`}
          </p>
        </div>
        <p className="display-md text-2xl text-acid">{formatINR(vkPrice?.price ?? product.price)}</p>
      </div>
      {isVk && vkPrice?.discount ? <p className="mt-2 text-sm font-bold uppercase tracking-wider text-[#e6c985]">18% pre-order exclusive · launches 5 Dec 2026</p> : null}
      {!inStock && (
        <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-fuchsia">Out of stock</p>
      )}
    </Link>
  );
}
