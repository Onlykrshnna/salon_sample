import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { LocationSection } from "@/components/sections/LocationSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Contact & Location",
  description: `Visit ${salonConfig.name} in ${salonConfig.locality}, ${salonConfig.city}. View live opening hours, directions, and WhatsApp contact details.`,
};

export default function ContactPage() {
  return (
    <>
      <section className="bg-ivory pt-16 pb-10 border-b border-border-light paper-grain">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Get in Touch
          </p>
          <h1 className="font-serif text-[44px] sm:text-[60px] text-luxury-black leading-[1.02] font-normal">
            Visit <em className="italic text-gold">{salonConfig.name}.</em>
          </h1>
          <p className="text-[15px] text-muted-grey max-w-2xl">
            Walk in or send us a quick WhatsApp message to reserve your preferred time and stylist.
          </p>
        </div>
      </section>
      <LocationSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
