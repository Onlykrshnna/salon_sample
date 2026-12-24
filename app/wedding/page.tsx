import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { WeddingSection } from "@/components/sections/WeddingSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Wedding & Groom Grooming",
  description: `Bespoke Indian groom makeovers, multi-week grooming timelines, and groomsmen scheduling at ${salonConfig.name}.`,
};

export default function WeddingPage() {
  return (
    <>
      <WeddingSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
