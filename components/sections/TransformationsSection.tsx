"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, MessageCircle } from "lucide-react";
import { transformations } from "@/data/transformations";
import { BeforeAfterSlider } from "@/components/interactive/BeforeAfterSlider";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/animations/Reveal";

export function TransformationsSection() {
  const { openBooking } = useBooking();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = transformations[activeIdx];

  return (
    <section
      id="transformations"
      className="bg-charcoal text-warm-white py-16 sm:py-20 lg:py-24 relative overflow-hidden jali-pattern-dark"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-14 items-center">
          {/* Slider */}
          <div className="max-w-[480px] w-full mx-auto lg:mx-0">
            <BeforeAfterSlider
              beforeImage={current.beforeImage}
              afterImage={current.afterImage}
              alt={current.title}
              useDemoBeforeTreatment={current.useDemoBeforeTreatment}
            />
          </div>

          {/* Info & switcher */}
          <Reveal className="space-y-6">
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-medium">
                Transformations
              </p>
              <h2 className="font-serif text-[38px] sm:text-[50px] lg:text-[54px] leading-[1.03] font-normal">
                Real People.
                <br />
                Remarkable <em className="italic text-gold">Transformations.</em>
              </h2>
              <p className="text-[15px] text-warm-white/75 leading-relaxed max-w-lg">
                Every transformation begins with understanding your face shape, texture, and
                personal rhythm.
              </p>
            </div>

            {current.isDemoInspiration && (
              <p className="inline-block text-[10.5px] uppercase tracking-[0.16em] text-gold border border-gold/40 bg-forest/60 px-3 py-1.5">
                Demo Style Inspiration · Replace with matched client before/after photos
              </p>
            )}

            {/* Category selector thumbnails */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {transformations.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={cn(
                      "group text-left border transition-all p-1.5 cursor-pointer",
                      active ? "border-gold bg-forest/60" : "border-warm-white/15 hover:border-gold/50"
                    )}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden mb-1.5">
                      <Image
                        src={item.afterImage}
                        alt={item.category}
                        fill
                        sizes="120px"
                        className="object-cover object-top"
                      />
                    </div>
                    <p
                      className={cn(
                        "text-[10.5px] uppercase tracking-[0.12em] truncate",
                        active ? "text-gold" : "text-warm-white/75"
                      )}
                    >
                      {item.category}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active details card */}
            <div className="border-t border-warm-white/15 pt-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-serif text-3xl text-warm-white">{current.title}</h3>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-warm-white/70 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold" />
                    {current.durationMinutes} min
                  </span>
                  <span className="font-serif text-2xl text-gold">
                    {formatINR(current.startingPrice, "starting")}
                  </span>
                </div>
              </div>

              <p className="text-sm text-warm-white/75 leading-relaxed">{current.description}</p>

              <div className="flex flex-wrap gap-2">
                {current.servicesPerformed.map((s) => (
                  <span
                    key={s}
                    className="text-[11px] uppercase tracking-[0.12em] text-warm-white/85 border border-warm-white/20 px-2.5 py-1"
                  >
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    openBooking({
                      serviceIds: current.serviceIds,
                      stylistId: current.stylistId ?? null,
                      lookRef: { id: current.id, name: current.title },
                      step: 1,
                    })
                  }
                  className="h-12 px-7 bg-gold text-luxury-black text-[11.5px] uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 rounded-[2px] hover:bg-warm-white transition-colors cursor-pointer"
                >
                  <span>Book This Look</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(
                    buildQuickWhatsAppMessage("hairstyle", {
                      lookName: current.title,
                      extra: `Services: ${current.servicesPerformed.join(", ")}.`,
                    })
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury btn-luxury-gold-outline h-12 px-5 text-[11.5px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Look to WhatsApp</span>
                </a>
              </div>

              <div className="pt-2">
                <Link
                  href="/transformations"
                  className="text-xs uppercase tracking-[0.16em] text-gold hover:text-warm-white underline underline-offset-4 transition-colors"
                >
                  View Full Transformation Gallery →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
