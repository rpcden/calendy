import type { Metadata } from "next";
import CollectionsShowcase from "@/components/home/CollectionsShowcase";
import HomeEdition from "@/components/home/HomeEdition";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  description: "VK Edition 2027, The Journey Edition wall calendar. Large and Small sizes, Matte or Glossy. Cash on Delivery and online payment.",
};

// Rendered per request so the first paint never shows an expired pre-order price.
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <HomeEdition serverNow={Date.now()} />
      <CollectionsShowcase />
      <FAQ />
      <Contact />
    </>
  );
}
