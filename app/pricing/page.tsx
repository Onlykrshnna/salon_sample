import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { PricingMenuSection } from "@/components/sections/PricingMenuSection";
import { PackageBuilderSection } from "@/components/sections/PackageBuilderSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Pricing & Packages",
  description: `Transparent pricing menu for haircuts, beard sculpting, spa rituals, colour and wedding packages at ${salonConfig.name}.`,
};

export default function PricingPage() {
  return (
    <>
      <section className="bg-ivory pt-16 pb-10 border-b border-border-light paper-grain">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Transparent Rates
          </p>
          <h1 className="font-serif text-[44px] sm:text-[60px] text-luxury-black leading-[1.02] font-normal">
            Honest Pricing. <em className="italic text-gold">Elevated</em> Care.
          </h1>
          <p className="text-[15px] text-muted-grey max-w-2xl">
            Add services below to calculate your estimated visit total, or assemble a custom ritual
            with automatic combo saving suggestions.
          </p>
        </div>
      </section>
      <PricingMenuSection />
      <PackageBuilderSection />
      <FinalCtaSection />
    </>
  );
}
