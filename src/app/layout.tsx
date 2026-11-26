import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SITE } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { default: `${SITE.name} | ${SITE.year} calendars`, template: `%s | ${SITE.name}` },
  description: `${SITE.year} wall and desk calendars, ready-made or personalised. Cash on Delivery and online payment across India.`,
};

export const viewport: Viewport = {
  themeColor: "#0d1030",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <Suspense fallback={null}><Breadcrumbs /></Suspense>
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
