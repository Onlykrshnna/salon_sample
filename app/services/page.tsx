import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { ServicesCatalog } from "@/components/interactive/ServicesCatalog";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Services",
  description: `Explore haircuts, beard sculpting, hair spa, luxury facials, hair colour and wedding grooming services at ${salonConfig.name}.`,
};

export default function ServicesPage() {
  return (
    <>
      <section className="bg-ivory py-16 sm:py-20 border-b border-border-light paper-grain">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Grooming Menu
          </p>
          <h1 className="font-serif text-[44px] sm:text-[60px] lg:text-[68px] text-luxury-black leading-[1.02] font-normal max-w-3xl">
            Precision Services for Every <em className="italic text-gold">Gentleman.</em>
          </h1>
          <p className="text-[15.5px] text-muted-grey max-w-2xl leading-relaxed">
            Every appointment begins with a thoughtful consultation and finishes with calm,
            unhurried detailing tailored to your hair texture and lifestyle.
          </p>
        </div>
      </section>
      <ServicesCatalog />
      <FinalCtaSection />
    </>
  );
}
