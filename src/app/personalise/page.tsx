import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Personalise" };

export default function PersonalisePage() {
  redirect("/cricketers/vk-journey-edition");
}
