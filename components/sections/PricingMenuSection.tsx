"use client";

import { useState } from "react";
import { ArrowRight, Check, Plus, Sparkles, Trash2 } from "lucide-react";
import { SERVICE_CATEGORIES, getServicesByCategory, type ServiceCategory } from "@/data/services";
import { salonConfig } from "@/data/salon";
import { useBooking } from "@/components/booking/BookingContext";
import { formatDuration, formatINR } from "@/lib/pricing";
import { OrnamentalDivider } from "@/components/ui/BrandLogo";
import { Reveal } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

export function PricingMenuSection() {
  const {
    selectedServiceIds,
    toggleService,
    removeService,
    replaceServicesWithPackage,
    summary,
    openBooking,
  } = useBooking();
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>("hair");

  const items = getServicesByCategory(activeCategory);

  return (
    <section
      id="pricing"
      className="bg-ivory py-16 sm:py-20 lg:py-24 border-b border-border-light paper-grain"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3 mb-10 sm:mb-12">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Service Menu
          </p>
          <h2 className="font-serif text-[38px] sm:text-[50px] lg:text-[56px] text-luxury-black leading-[1.03] font-normal">
            Exceptional Grooming.
            <br />
            <em className="italic text-gold">Honest</em> Pricing.
          </h2>
          <p className="text-[15px] text-muted-grey">
            Explore our services and build your perfect visit.
          </p>
          <OrnamentalDivider className="pt-2" />
        </Reveal>

        {/* Category Tabs */}
        <div
          className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto pb-2 mb-10 border-b border-border-light"
          role="tablist"
          aria-label="Service pricing categories"
        >
          {SERVICE_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "px-4 sm:px-5 py-2.5 text-[11.5px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors border-b-2 -mb-[9px] cursor-pointer",
                  active
                    ? "border-gold text-luxury-black font-semibold"
                    : "border-transparent text-muted-grey hover:text-luxury-black"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_0.75fr] gap-10 lg:gap-12 items-start">
          {/* Editorial menu list */}
          <div className="bg-warm-white border border-border-light p-6 sm:p-9">
            <div className="divide-y divide-border-light">
              {items.map((svc) => {
                const selected = selectedServiceIds.includes(svc.id);
                return (
                  <div
                    key={svc.id}
                    className="py-5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-3">
                        <h3 className="font-serif text-[23px] sm:text-[26px] text-luxury-black leading-tight shrink-0">
                          {svc.name}
                        </h3>
                        <span
                          className="hidden sm:block flex-1 border-b border-dotted border-border-light mb-1.5"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-xs sm:text-[13px] text-muted-grey mt-1 leading-relaxed">
                        {svc.shortDescription}
                      </p>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-dark-gold mt-1.5">
                        {svc.durationMinutes} min
                        {svc.priceType === "starting" ? " · Starting price" : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-3.5 sm:gap-5 shrink-0">
                      <span className="font-serif text-2xl sm:text-[26px] text-luxury-black">
                        {formatINR(svc.price, svc.priceType)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleService(svc.id)}
                        aria-label={selected ? `Remove ${svc.name}` : `Add ${svc.name}`}
                        className={cn(
                          "w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer",
                          selected
                            ? "bg-luxury-black border-luxury-black text-gold"
                            : "border-border-light text-luxury-black hover:border-luxury-black"
                        )}
                      >
                        {selected ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 pt-4 border-t border-border-light text-[11px] text-muted-grey leading-relaxed">
              {salonConfig.variablePriceNote} {salonConfig.taxNote}
            </p>
          </div>

          {/* Sticky desktop booking summary */}
          <aside className="bg-warm-white border border-border-light p-6 sm:p-7 lg:sticky lg:top-24 space-y-5">
            <div className="border-b border-border-light pb-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-dark-gold">Your Visit</p>
                <h3 className="font-serif text-2xl text-luxury-black">Booking Estimate</h3>
              </div>
              <span className="w-8 h-8 bg-soft-beige text-luxury-black text-xs font-semibold flex items-center justify-center">
                {summary.selectedServices.length}
              </span>
            </div>

            {summary.selectedServices.length === 0 ? (
              <p className="text-sm text-muted-grey leading-relaxed py-4">
                Tap the <strong className="text-luxury-black">+</strong> button beside any service
                to calculate your estimated total and duration.
              </p>
            ) : (
              <ul className="divide-y divide-border-light max-h-60 overflow-y-auto pr-1">
                {summary.selectedServices.map((svc) => (
                  <li key={svc.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="text-luxury-black truncate">{svc.name}</p>
                      <p className="text-[11px] text-muted-grey">{svc.durationMinutes} min</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-medium">{formatINR(svc.price, svc.priceType)}</span>
                      <button
                        type="button"
                        onClick={() => removeService(svc.id)}
                        aria-label={`Remove ${svc.name}`}
                        className="text-muted-grey hover:text-luxury-black cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {summary.suggestedPackage && (
              <div className="p-3.5 bg-forest text-warm-white text-xs space-y-2">
                <p className="text-gold uppercase tracking-[0.14em] text-[10px] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Package Suggestion
                </p>
                <p className="leading-relaxed">
                  Save <strong>{formatINR(summary.suggestedPackage.savings)}</strong> by choosing{" "}
                  <strong>{summary.suggestedPackage.pkg.name}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    replaceServicesWithPackage(
                      summary.suggestedPackage!.pkg.id,
                      summary.suggestedPackage!.overlappingServiceIds
                    )
                  }
                  className="text-gold underline underline-offset-4 text-[11px] uppercase tracking-[0.14em] cursor-pointer"
                >
                  Switch & Save →
                </button>
              </div>
            )}

            <div className="border-t border-border-light pt-4 space-y-2">
              <div className="flex justify-between text-xs text-muted-grey">
                <span>Estimated Duration</span>
                <span>{formatDuration(summary.totalDuration)}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-[0.16em] text-luxury-black font-medium">
                  {summary.hasVariablePricing ? "Min. Estimate" : "Estimated Total"}
                </span>
                <span className="font-serif text-3xl text-luxury-black">
                  {formatINR(summary.totalPrice, summary.hasVariablePricing ? "starting" : "fixed")}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openBooking({ step: summary.selectedServices.length > 0 ? 1 : 0 })}
              className="btn-luxury btn-luxury-dark w-full h-12 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer"
            >
              <span>Continue Booking</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
