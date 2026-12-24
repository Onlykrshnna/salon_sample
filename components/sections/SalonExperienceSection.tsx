"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CalendarIconCustom, NawabMonogram } from "@/components/ui/BrandLogo";
import { useBooking } from "@/components/booking/BookingContext";

export function SalonExperienceSection() {
  const { openBooking } = useBooking();

  return (
    <section
      aria-label="Salon experience and booking"
      className="border-b border-border-light overflow-hidden"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.34fr_0.88fr] min-h-[380px] lg:min-h-[440px]">
        {/* Col 1: Charcoal */}
        <div className="bg-charcoal text-warm-white px-7 sm:px-10 lg:px-12 py-12 lg:py-16 flex flex-col justify-between gap-8 relative overflow-hidden">
          <p className="text-[10.5px] uppercase tracking-[0.26em] text-gold">
            Walk In or Book Online
          </p>
          <div className="space-y-4">
            <h2 className="font-serif text-4xl sm:text-[44px] leading-[1.04] font-normal">
              Your Style.
              <br />
              Our <em className="italic text-gold">Passion.</em>
            </h2>
            <p className="text-sm text-warm-white/75 leading-relaxed max-w-xs">
              Experience the quiet harmony of traditional craftsmanship, architectural calm, and
              modern confidence.
            </p>
          </div>
          <NawabMonogram className="w-10 h-10 opacity-75" color="gold" />
        </div>

        {/* Col 2: Interior Photo */}
        <div className="relative aspect-[4/3] lg:aspect-auto w-full overflow-hidden bg-luxury-black">
          <Image
            src="/images/salon-interior.jpg"
            alt="NAWAB Grooming House luxury interior with fluted walnut wood, brass arched mirrors, and cognac leather chairs"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover"
          />
        </div>

        {/* Col 3: Warm Ivory */}
        <div className="bg-ivory text-luxury-black px-7 sm:px-10 lg:px-12 py-12 lg:py-16 flex flex-col justify-between gap-8 paper-grain">
          <CalendarIconCustom className="w-10 h-10 text-dark-gold" />
          <div className="space-y-4">
            <p className="text-[10.5px] uppercase tracking-[0.26em] text-dark-gold font-medium">
              Ready for a Fresh Look?
            </p>
            <h2 className="font-serif text-4xl sm:text-[42px] leading-[1.04] font-normal">
              Book Your Appointment Today.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => openBooking({ step: 0 })}
            className="btn-luxury btn-luxury-dark h-12 px-7 text-[11.5px] uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] w-fit cursor-pointer"
          >
            <span>Book Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
