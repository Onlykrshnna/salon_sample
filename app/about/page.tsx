import type { Metadata } from "next";
import Image from "next/image";
import { salonConfig } from "@/data/salon";
import { OrnamentalDivider } from "@/components/ui/BrandLogo";
import { SalonExperienceSection } from "@/components/sections/SalonExperienceSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Our Story",
  description: `The heritage, philosophy, and craftsmanship behind ${salonConfig.name} — ${salonConfig.subtitle}.`,
};

export default function AboutPage() {
  return (
    <>
      <section className="bg-ivory py-16 sm:py-24 border-b border-border-light paper-grain">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
            <div className="space-y-6">
              <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
                Our Story
              </p>
              <h1 className="font-serif text-[46px] sm:text-[62px] text-luxury-black leading-[1.0] font-normal">
                Where Heritage Meets <em className="italic text-gold">Modern</em> Precision.
              </h1>
              <p className="text-[15.5px] text-muted-grey leading-[1.75]">
                {salonConfig.name} was envisioned as a calm refuge from rushed assembly-line
                haircuts. Inspired by classic Indian haveli hospitality, warm brass detailing, and
                contemporary international barbering, every visit is designed to feel unhurried,
                considered, and unmistakably personal.
              </p>
              <p className="text-[15.5px] text-muted-grey leading-[1.75]">
                From college students refining their first signature look to grooms preparing for
                three days of wedding celebrations, we combine honest transparent pricing with
                genuinely attentive craft.
              </p>
              <OrnamentalDivider className="justify-start max-w-xs" />
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.24em] text-dark-gold font-medium">
                  {salonConfig.romanHindiTagline}
                </p>
                <p className="text-sm text-muted-grey">{salonConfig.hindiTagline}</p>
              </div>
            </div>

            <div className="relative p-3 border border-gold/40 rounded-t-[260px] rounded-b-[4px] max-w-[480px] mx-auto w-full">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[250px] rounded-b-[2px]">
                <Image
                  src="/images/salon-interior.jpg"
                  alt={`${salonConfig.name} interior architecture`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-white py-16 sm:py-20 border-b border-border-light">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            {
              num: "01",
              title: "Unhurried Consultation",
              desc: "We study your hair growth pattern, facial geometry, and morning routine before picking up the scissors.",
            },
            {
              num: "02",
              title: "Disciplined Craft",
              desc: "Fresh blades, sterilised combs, calibrated clippers, and skin-first botanical products suited to Indian conditions.",
            },
            {
              num: "03",
              title: "Affordable Luxury",
              desc: "Warm architecture and bespoke care kept honest, transparent, and welcoming for everyday neighbourhood visits.",
            },
          ].map((pillar) => (
            <div key={pillar.num} className="space-y-3 border-t border-gold/50 pt-5">
              <span className="text-[11px] tracking-[0.24em] text-dark-gold">{pillar.num}</span>
              <h2 className="font-serif text-3xl text-luxury-black">{pillar.title}</h2>
              <p className="text-sm text-muted-grey leading-relaxed">{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <SalonExperienceSection />
      <FinalCtaSection />
    </>
  );
}
