"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { salonConfig } from "@/data/salon";
import { useBooking } from "@/components/booking/BookingContext";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { OrnamentalDivider } from "@/components/ui/BrandLogo";
import { Reveal } from "@/components/animations/Reveal";

export function FinalCtaSection() {
  const { openBooking } = useBooking();

  return (
    <section className="bg-luxury-black text-warm-white py-16 sm:py-20 lg:py-24 relative overflow-hidden jali-pattern-dark">
      <div className="max-w-[820px] mx-auto px-5 sm:px-8 text-center relative z-10">
        <Reveal className="space-y-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-gold">
            {salonConfig.romanHindiTagline}
          </p>
          <h2 className="font-serif text-[42px] sm:text-[56px] lg:text-[62px] leading-[1.02] font-normal">
            Crafted for the <em className="italic text-gold">Modern</em> Gentleman.
          </h2>
          <p className="text-sm sm:text-[15.5px] text-warm-white/75 max-w-lg mx-auto leading-relaxed">
            Step in for a sharp refresh, a relaxing ritual, or your wedding week preparation.
            Request your preferred time in seconds.
          </p>
          <OrnamentalDivider tone="dark" className="py-2" />
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="h-12 px-8 bg-gold text-luxury-black text-[11.5px] uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 rounded-[2px] hover:bg-warm-white transition-colors cursor-pointer"
            >
              <span>Book Your Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildWhatsAppUrl(buildQuickWhatsAppMessage("booking"))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-luxury btn-luxury-gold-outline h-12 px-7 text-[11.5px] uppercase tracking-[0.18em] inline-flex items-center gap-2 rounded-[2px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
