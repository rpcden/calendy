import Link from "next/link";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import SpecSheet from "@/components/SpecSheet";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import { PRODUCTS } from "@/lib/products";
import { SITE } from "@/lib/site";

export default function Home() {
  const vkEdition = PRODUCTS[0];

  return (
    <>
      <Hero />

      <section className="mx-auto max-w-[1500px] px-5 pb-24 pt-28 md:px-10 md:pb-32 md:pt-40">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-5xl md:text-8xl">A special edition for 2027</h2>
          <Link href="/cricketers/vk-journey-edition" className="btn btn-ghost">Explore VK Edition</Link>
        </div>
        <div className="mx-auto mt-14 mb-8 w-full max-w-2xl">
          <ProductCard product={vkEdition} priority month={0} />
        </div>
      </section>

      <SpecSheet />
      <Testimonials />
      <FAQ />
      <Contact />
    </>
  );
}
