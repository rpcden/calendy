import type { Metadata } from "next";
import VKJourneyProduct from "@/components/VKJourneyProduct";

export const metadata: Metadata = {
  title: "VK Edition 2027 – The Journey Edition",
  description: "Reserve the VK Edition 2027 Journey Edition calendar. Official launch 5 December 2026.",
};

export default function VKJourneyEditionPage() {
  return <VKJourneyProduct />;
}
