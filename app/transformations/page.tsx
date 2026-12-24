import type { Metadata } from "next";
import { salonConfig } from "@/data/salon";
import { TransformationsGallery } from "@/components/interactive/TransformationsGallery";
import { SignatureLookSection } from "@/components/sections/SignatureLookSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Transformations & Style Gallery",
  description: `Explore interactive before-and-after grooming inspirations and discover your signature hairstyle at ${salonConfig.name}.`,
};

export default function TransformationsPage() {
  return (
    <>
      <section className="bg-luxury-black text-warm-white py-16 sm:py-20 border-b border-gold/25">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-medium">
            Lookbook &amp; Transformations
          </p>
          <h1 className="font-serif text-[44px] sm:text-[60px] leading-[1.02] font-normal max-w-3xl">
            Every Cut Tells a <em className="italic text-gold">Story.</em>
          </h1>
          <p className="text-[15px] text-warm-white/75 max-w-2xl leading-relaxed">
            Drag each divider to explore tonal framing and grooming inspiration. Demo previews
            shown here can be replaced with matched client photographs with consent.
          </p>
        </div>
      </section>
      <TransformationsGallery />
      <SignatureLookSection />
      <FinalCtaSection />
    </>
  );
}
