import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { StylistsSection } from "@/components/sections/StylistsSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Meet Our Stylists",
  description: `Meet the barbers, fade specialists, beard architects, and wedding grooming artists at ${salonConfig.name}.`,
};

export default function TeamPage() {
  return (
    <>
      <section className="bg-ivory pt-16 pb-10 border-b border-border-light paper-grain">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Our Team
          </p>
          <h1 className="font-serif text-[44px] sm:text-[60px] text-luxury-black leading-[1.02] font-normal">
            Crafted by <em className="italic text-gold">Dedicated</em> Hands.
          </h1>
          <p className="text-[15px] text-muted-grey max-w-2xl">
            Select any stylist to view their specialities and preselect them in your appointment
            request.
          </p>
        </div>
      </section>
      <StylistsSection />
      <FinalCtaSection />
    </>
  );
}
