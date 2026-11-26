import ProductCard from "@/components/ProductCard";
import { getProductsByCollection } from "@/lib/products";
import type { Collection } from "@/lib/collections";

export default function CollectionProductGrid({ collection }: { collection: Collection }) {
  const products = getProductsByCollection(collection.slug);

  if (products.length === 0) {
    return <p className="text-bone-dim">Calendars coming soon in this collection.</p>;
  }

  return (
    <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
      {products.map((product, i) => (
        <div key={product.slug} className={i % 2 === 1 ? "sm:mt-8" : ""}>
          <ProductCard product={product} month={(i * 2 + 3) % 12} />
        </div>
      ))}
    </div>
  );
}