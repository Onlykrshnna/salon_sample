"use client";

import Image from "next/image";
import { Check, Clock, Plus } from "lucide-react";
import { SERVICE_CATEGORIES, getServicesByCategory } from "@/data/services";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function ServicesCatalog() {
  const { openServiceDrawer, toggleService, selectedServiceIds } = useBooking();

  return (
    <section className="bg-warm-white py-14 sm:py-20">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 space-y-16">
        {SERVICE_CATEGORIES.map((cat) => {
          const items = getServicesByCategory(cat.id);
          return (
            <div key={cat.id} id={cat.id} className="scroll-mt-24 space-y-7">
              <div className="border-b border-border-light pb-4 flex items-baseline justify-between gap-4">
                <h2 className="font-serif text-3xl sm:text-4xl text-luxury-black">{cat.label}</h2>
                <span className="text-[11px] uppercase tracking-[0.2em] text-dark-gold">
                  {items.length} {items.length === 1 ? "Offering" : "Offerings"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((svc) => {
                  const selected = selectedServiceIds.includes(svc.id);
                  return (
                    <article
                      key={svc.id}
                      className="border border-border-light bg-ivory flex flex-col overflow-hidden group"
                    >
                      {svc.image && (
                        <div className="relative aspect-[4/3] overflow-hidden bg-charcoal">
                          <Image
                            src={svc.image}
                            alt={svc.name}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="font-serif text-2xl text-luxury-black leading-tight">
                              {svc.name}
                            </h3>
                            <span className="font-serif text-2xl text-dark-gold shrink-0">
                              {formatINR(svc.price, svc.priceType)}
                            </span>
                          </div>
                          <p className="text-xs text-muted-grey inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-dark-gold" /> {svc.durationMinutes} min
                          </p>
                          <p className="text-sm text-muted-grey leading-relaxed pt-1">
                            {svc.shortDescription}
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5 pt-3 border-t border-border-light">
                          <button
                            type="button"
                            onClick={() => openServiceDrawer(svc)}
                            className="flex-1 h-10 border border-border-light bg-warm-white hover:border-luxury-black text-[11px] uppercase tracking-[0.15em] transition-colors cursor-pointer"
                          >
                            View Details
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleService(svc.id)}
                            aria-label={selected ? `Remove ${svc.name}` : `Add ${svc.name}`}
                            className={cn(
                              "h-10 px-4 border text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer",
                              selected
                                ? "bg-luxury-black border-luxury-black text-gold"
                                : "border-luxury-black text-luxury-black hover:bg-luxury-black hover:text-warm-white"
                            )}
                          >
                            {selected ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Added
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" /> Add
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
