"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { stylists, type StylistProfile } from "@/data/stylists";
import { useBooking } from "@/components/booking/BookingContext";
import { Reveal } from "@/components/animations/Reveal";

export function StylistsSection() {
  const { openBooking } = useBooking();
  const [activeStylist, setActiveStylist] = useState<StylistProfile | null>(null);

  return (
    <section id="team" className="bg-warm-white py-16 sm:py-20 lg:py-24 border-b border-border-light">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <Reveal className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
              Master Craftsmen
            </p>
            <h2 className="font-serif text-[38px] sm:text-[50px] lg:text-[54px] text-luxury-black leading-[1.03] font-normal">
              The Hands Behind Your <em className="italic text-gold">Look.</em>
            </h2>
          </Reveal>
          <div className="space-y-2 md:text-right">
            <p className="text-xs text-muted-grey">
              Demo team profiles — replace with verified staff photography and bios.
            </p>
            <Link
              href="/team"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-dark-gold hover:text-luxury-black transition-colors"
            >
              <span>Meet Full Team</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {stylists.map((stylist, idx) => (
            <Reveal key={stylist.id} delay={idx * 0.06}>
              <article className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => setActiveStylist(stylist)}
                  className="relative aspect-[3/4] overflow-hidden rounded-[3px] bg-charcoal text-left cursor-pointer"
                >
                  <Image
                    src={stylist.image}
                    alt={stylist.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/85 via-luxury-black/20 to-transparent opacity-60 group-hover:opacity-95 transition-opacity" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-warm-white">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-gold mb-1 opacity-90">
                      {stylist.specialities[0]}
                    </p>
                    <h3 className="font-serif text-2xl leading-tight">{stylist.name}</h3>
                    <p className="text-xs text-warm-white/80 mt-0.5">{stylist.role}</p>
                    <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-gold mt-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      View Profile <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Stylist Profile Modal */}
      <AnimatePresence>
        {activeStylist && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeStylist.name}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveStylist(null)}
              className="fixed inset-0 bg-luxury-black/70 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              className="relative z-10 w-full max-w-[740px] max-h-[90vh] overflow-y-auto bg-ivory border border-border-light grid grid-cols-1 md:grid-cols-[0.9fr_1.1fr]"
            >
              <div className="relative aspect-[3/4] md:aspect-auto md:min-h-[420px]">
                <Image
                  src={activeStylist.image}
                  alt={activeStylist.name}
                  fill
                  sizes="340px"
                  className="object-cover object-top"
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-dark-gold">
                        {activeStylist.experience}
                      </p>
                      <h3 className="font-serif text-3xl text-luxury-black leading-tight mt-1">
                        {activeStylist.name}
                      </h3>
                      <p className="text-xs text-muted-grey">{activeStylist.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveStylist(null)}
                      aria-label="Close profile"
                      className="w-8 h-8 border border-border-light flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-muted-grey leading-relaxed">{activeStylist.bio}</p>

                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.2em] text-dark-gold mb-2">
                      Specialities
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeStylist.specialities.map((sp) => (
                        <span
                          key={sp}
                          className="text-[11px] border border-border-light bg-warm-white px-2.5 py-1 text-luxury-black"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.2em] text-dark-gold mb-1.5">
                      Techniques
                    </p>
                    <ul className="text-xs text-muted-grey space-y-1">
                      {activeStylist.techniques.map((t) => (
                        <li key={t}>· {t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const id = activeStylist.id;
                    setActiveStylist(null);
                    openBooking({ stylistId: id, step: 0 });
                  }}
                  className="btn-luxury btn-luxury-dark w-full h-11 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer"
                >
                  <span>Book with {activeStylist.name.split(" ")[0]}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
