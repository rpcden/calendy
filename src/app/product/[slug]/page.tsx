import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PRODUCTS, getProduct } from "@/lib/products";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? p.name : "Calendar", description: p?.description };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  if (slug === "vk-journey-edition") redirect("/cricketers/vk-journey-edition");
  notFound();
}
