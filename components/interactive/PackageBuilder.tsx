"use client";

import { ArrowRight, Check, MessageCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import { services } from "@/data/services";
import { useBooking } from "@/components/booking/BookingContext";
import { formatDuration, formatINR } from "@/lib/pricing";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const BUILDER_IDS = [
  "classic-haircut",
  "premium-haircut",
  "beard-trim",
  "beard-sculpting",
  "hair-wash-styling",
  "head-massage",
  "d-tan-treatment",
  "premium-facial",
  "hair-spa",
];

export function PackageBuilder() {
  const {
    selectedServiceIds,
    toggleService,
    removeService,
    replaceServicesWithPackage,
    summary,
    openBooking,
  } = useBooking();

  const builderServices = BUILDER_IDS.map((id) => services.find((s) => s.id === id)).filter(Boolean);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-8 items-start">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
        {builderServices.map((svc) => {
          if (!svc) return null;
          const active = selectedServiceIds.includes(svc.id);
          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => toggleService(svc.id)}
              className={cn(
                "p-4 border text-left transition-all cursor-pointer flex flex-col justify-between gap-3",
                active
                  ? "border-luxury-black bg-luxury-black text-warm-white"
                  : "border-border-light bg-warm-white hover:border-gold text-luxury-black"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-serif text-xl leading-snug">{svc.name}</span>
                <span
                  className={cn(
                    "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                    active ? "border-gold bg-gold text-luxury-black" : "border-border-light text-luxury-black"
                  )}
                >
                  {active ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-current/15">
                <span className={active ? "text-warm-white/75" : "text-muted-grey"}>
                  {svc.durationMinutes} min
                </span>
                <span className={cn("font-medium", active ? "text-gold" : "text-luxury-black")}>
                  {formatINR(svc.price, svc.priceType)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live ritual summary */}
      <div className="bg-charcoal text-warm-white p-6 sm:p-7 border border-gold/30 lg:sticky lg:top-24 space-y-5">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-gold">Your Personalised Ritual</p>
          <h3 className="font-serif text-3xl mt-1">
            {summary.selectedServices.length === 0
              ? "Build Your Visit"
              : `${summary.selectedServices.length} ${
                  summary.selectedServices.length === 1 ? "Service" : "Services"
                }`}
          </h3>
        </div>

        {summary.selectedServices.length === 0 ? (
          <p className="text-sm text-warm-white/70 leading-relaxed py-4 border-y border-warm-white/15">
            Tap any services on the left to calculate duration, live pricing, and eligible combo
            savings automatically.
          </p>
        ) : (
          <ul className="divide-y divide-warm-white/12 border-y border-warm-white/15">
            {summary.selectedServices.map((svc) => (
              <li key={svc.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{svc.name}</span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-gold">{formatINR(svc.price, svc.priceType)}</span>
                  <button
                    type="button"
                    onClick={() => removeService(svc.id)}
                    aria-label={`Remove ${svc.name}`}
                    className="text-warm-white/50 hover:text-warm-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}

        {summary.suggestedPackage && (
          <div className="p-3.5 bg-forest border border-gold/40 text-xs space-y-2">
            <p className="text-gold uppercase tracking-[0.14em] text-[10px] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Smart Package Saving
            </p>
            <p>
              Save <strong>{formatINR(summary.suggestedPackage.savings)}</strong> with{" "}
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
              Apply Combo →
            </button>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-xs text-warm-white/70 flex justify-between">
            <span>Estimated Duration</span>
            <span>{formatDuration(summary.totalDuration)}</span>
          </p>
          <p className="flex justify-between items-baseline">
            <span className="text-xs uppercase tracking-[0.16em] text-warm-white/80">
              {summary.hasVariablePricing ? "Starting Estimate" : "Estimated Total"}
            </span>
            <span className="font-serif text-3xl text-gold">
              {formatINR(summary.totalPrice, summary.hasVariablePricing ? "starting" : "fixed")}
            </span>
          </p>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={summary.selectedServices.length === 0}
            onClick={() => openBooking({ step: 1 })}
            className="w-full h-11 bg-gold text-luxury-black text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-2 rounded-[2px] disabled:opacity-40 cursor-pointer hover:bg-warm-white transition-colors"
          >
            <span>Continue Booking</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <a
            href={buildWhatsAppUrl(
              buildQuickWhatsAppMessage("booking", {
                services: summary.selectedServices.map((s) => s.name),
              })
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-luxury btn-luxury-gold-outline w-full h-10 text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 rounded-[2px]"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Request on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
