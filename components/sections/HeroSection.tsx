"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { salonConfig } from "@/data/salon";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const { openBooking } = useBooking();

  return (
    <section
      aria-label="Hero"
      className="relative bg-ivory overflow-hidden border-b border-border-light/60"
    >
      {/* DESKTOP HERO (lg+) — 40/60 editorial split with feathered ivory gradient */}
      <div className="hidden lg:block relative h-[600px] xl:h-[640px] max-w-[1600px] mx-auto">
        {/* Right-bleeding hero photo */}
        <div className="absolute top-0 bottom-0 right-0 w-[68%] xl:w-[66%] overflow-hidden">
          <Image
            src="/images/hero-desktop.jpg"
            alt="Well-groomed Indian gentleman receiving a precision haircut at NAWAB luxury barbershop"
            fill
            priority
            sizes="(min-width: 1024px) 66vw, 100vw"
            className="object-cover object-[center_20%] hero-zoom-in"
          />
          {/* Soft ivory-to-transparent feather seam (no hard vertical split) */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, #F8F6F1 0%, rgba(248,246,241,0.92) 14%, rgba(248,246,241,0.45) 34%, rgba(248,246,241,0) 58%)",
            }}
          />
          {/* Very subtle warm bottom edge vignette */}
          <div
            className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
            style={{
              background: "linear-gradient(0deg, rgba(248,246,241,0.22) 0%, rgba(248,246,241,0) 100%)",
            }}
          />
        </div>

        {/* Left editorial content */}
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-10 xl:px-14 flex items-center">
          <div className="max-w-[500px] xl:max-w-[540px] space-y-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="text-[11px] xl:text-[12px] uppercase tracking-[0.26em] text-dark-gold font-medium flex items-center gap-3"
            >
              <span className="w-8 h-px bg-gold inline-block" aria-hidden="true" />
              <span>The Art of Indian Grooming</span>
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: EASE }}
              className="font-serif font-normal text-luxury-black text-[76px] xl:text-[88px] leading-[0.98] tracking-[-0.02em]"
            >
              More Than
              <br />
              a{" "}
              <em className="italic font-normal text-gold">
                Haircut.
              </em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
              className="text-[15.5px] xl:text-[16.5px] text-muted-grey leading-[1.65] max-w-[400px]"
            >
              Precision cuts. Signature beards. Timeless grooming crafted for the modern Indian
              gentleman.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: EASE }}
              className="flex items-center gap-3.5 pt-2"
            >
              <button
                type="button"
                onClick={() => openBooking({ step: 0 })}
                className="btn-luxury btn-luxury-dark h-12 px-7 rounded-[2px] text-[11.5px] font-medium uppercase tracking-[0.16em] inline-flex items-center gap-2.5 group cursor-pointer"
              >
                <span>Book Your Appointment</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
              <Link
                href="/services"
                className="btn-luxury btn-luxury-outline h-12 px-6 rounded-[2px] text-[11.5px] font-medium uppercase tracking-[0.16em] inline-flex items-center"
              >
                View Services
              </Link>
            </motion.div>

            {/* Honest trust micro-bar (never fabricating review counts) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.48 }}
              className="pt-4 border-t border-border-light/90 flex items-center gap-6 text-[11.5px] text-muted-grey"
            >
              {salonConfig.googleRating && salonConfig.googleReviewCount ? (
                <span className="inline-flex items-center gap-2 text-luxury-black font-medium">
                  <span className="text-gold">★</span> {salonConfig.googleRating} ·{" "}
                  {salonConfig.googleReviewCount} Google Reviews
                </span>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-dark-gold" />
                    <span>Personalised Styling</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-dark-gold" />
                    <span>Professional Grooming</span>
                  </span>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET HERO (< lg) — dedicated vertical editorial layout */}
      <div className="lg:hidden relative flex flex-col">
        <div className="relative w-full aspect-[4/4.6] sm:aspect-[16/10] overflow-hidden">
          <Image
            src="/images/hero-mobile.jpg"
            alt="Precision haircut at NAWAB luxury barbershop"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_20%] hero-zoom-in"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(248,246,241,0) 0%, rgba(248,246,241,0.85) 70%, #F8F6F1 100%)",
            }}
          />
        </div>

        <div className="px-5 sm:px-8 pb-8 -mt-10 relative z-10 space-y-4">
          <p className="text-[10.5px] uppercase tracking-[0.24em] text-dark-gold font-medium flex items-center gap-2.5">
            <span className="w-6 h-px bg-gold inline-block" aria-hidden="true" />
            The Art of Indian Grooming
          </p>

          <h1 className="font-serif font-normal text-luxury-black text-[46px] sm:text-[60px] leading-[1.02] tracking-[-0.015em]">
            More Than a <em className="italic text-gold">Haircut.</em>
          </h1>

          <p className="text-[15px] text-muted-grey leading-relaxed max-w-md">
            Precision cuts. Signature beards. Timeless grooming for the modern Indian gentleman.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="btn-luxury btn-luxury-dark h-12 px-6 rounded-[2px] text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Book Your Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <Link
              href="/services"
              className="btn-luxury btn-luxury-outline h-11 px-6 rounded-[2px] text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center justify-center"
            >
              View Services
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
