"use client";

import { useState } from "react";
import { ArrowRight, Clock, MessageCircle } from "lucide-react";
import { TRANSFORMATION_CATEGORIES, transformations, type TransformationCategory } from "@/data/transformations";
import { BeforeAfterSlider } from "@/components/interactive/BeforeAfterSlider";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function TransformationsGallery() {
  const { openBooking } = useBooking();
  const [category, setCategory] = useState<TransformationCategory>("All");

  const filtered =
    category === "All"
      ? transformations
      : transformations.filter((t) => t.category === category);

  return (
    <section className="bg-charcoal text-warm-white py-14 sm:py-20 jali-pattern-dark">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-10">
        {/* Filter bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-warm-white/15">
          {TRANSFORMATION_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "px-4 py-2 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap border transition-colors cursor-pointer",
                category === cat
                  ? "border-gold bg-gold text-luxury-black font-semibold"
                  : "border-warm-white/20 text-warm-white/80 hover:border-gold"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-center text-warm-white/70 py-16">
            No demo examples in this category yet. Select &ldquo;All&rdquo; to explore current looks.
          </p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="border border-gold/25 bg-luxury-black/50 p-5 sm:p-6 space-y-5"
              >
                <BeforeAfterSlider
                  beforeImage={item.beforeImage}
                  afterImage={item.afterImage}
                  alt={item.title}
                  useDemoBeforeTreatment={item.useDemoBeforeTreatment}
                />

                <div className="space-y-3 pt-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gold">{item.category}</p>
                      <h2 className="font-serif text-3xl text-warm-white">{item.title}</h2>
                    </div>
                    <span className="font-serif text-2xl text-gold shrink-0">
                      {formatINR(item.startingPrice, "starting")}
                    </span>
                  </div>
                  <p className="text-sm text-warm-white/75 leading-relaxed">{item.description}</p>
                  <p className="text-xs text-warm-white/65 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold" /> Approx. {item.durationMinutes} min ·{" "}
                    {item.servicesPerformed.join(" · ")}
                  </p>
                  {item.isDemoInspiration && (
                    <p className="text-[10px] uppercase tracking-[0.16em] text-gold/80">
                      Demo Style Inspiration
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        openBooking({
                          serviceIds: item.serviceIds,
                          stylistId: item.stylistId ?? null,
                          lookRef: { id: item.id, name: item.title },
                          step: 1,
                        })
                      }
                      className="h-10 px-5 bg-gold text-luxury-black text-[11px] uppercase tracking-[0.15em] font-semibold inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
                    >
                      <span>Book This Look</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        buildQuickWhatsAppMessage("hairstyle", { lookName: item.title })
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-luxury btn-luxury-gold-outline h-10 px-4 text-[11px] uppercase tracking-[0.15em] inline-flex items-center gap-1.5 rounded-[2px]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
