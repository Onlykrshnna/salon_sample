import { HeroSection } from "@/components/sections/HeroSection";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { FeaturedServicesSection } from "@/components/sections/FeaturedServicesSection";
import { TransformationsSection } from "@/components/sections/TransformationsSection";
import { PricingMenuSection } from "@/components/sections/PricingMenuSection";
import { SignatureLookSection } from "@/components/sections/SignatureLookSection";
import { WeddingSection } from "@/components/sections/WeddingSection";
import { StylistsSection } from "@/components/sections/StylistsSection";
import { SalonExperienceSection } from "@/components/sections/SalonExperienceSection";
import { ReviewsSection } from "@/components/sections/ReviewsSection";
import { LocationSection } from "@/components/sections/LocationSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TrustStrip />
      <FeaturedServicesSection />
      <TransformationsSection />
      <PricingMenuSection />
      <SignatureLookSection />
      <WeddingSection />
      <StylistsSection />
      <SalonExperienceSection />
      <ReviewsSection />
      <LocationSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
