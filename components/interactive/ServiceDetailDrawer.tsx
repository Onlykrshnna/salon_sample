"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Clock, MessageCircle, Plus, X } from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { getServiceById } from "@/data/services";
import { formatINR } from "@/lib/pricing";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function ServiceDetailDrawer() {
  const {
    activeServiceDrawer,
    closeServiceDrawer,
    selectedServiceIds,
    toggleService,
    openBooking,
  } = useBooking();

  useEffect(() => {
    if (!activeServiceDrawer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeServiceDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeServiceDrawer, closeServiceDrawer]);

  const service = activeServiceDrawer;
  const isSelected = service ? selectedServiceIds.includes(service.id) : false;

  return (
    <AnimatePresence>
      {service && (
        <div
          className="fixed inset-0 z-[105]"
          role="dialog"
          aria-modal="true"
          aria-label={service.name}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeServiceDrawer}
            className="fixed inset-0 bg-luxury-black/60 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-[460px] bg-ivory border-l border-border-light flex flex-col overflow-y-auto"
          >
            <div className="p-5 border-b border-border-light flex items-center justify-between shrink-0 bg-warm-white">
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-dark-gold">
                Service Details
              </p>
              <button
                type="button"
                onClick={closeServiceDrawer}
                aria-label="Close service details"
                className="w-9 h-9 border border-border-light flex items-center justify-center hover:border-luxury-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {service.image && (
              <div className="relative aspect-[4/3] w-full overflow-hidden shrink-0">
                <Image
                  src={service.image}
                  alt={service.name}
                  fill
                  sizes="460px"
                  className="object-cover object-top"
                />
              </div>
            )}

            <div className="p-6 space-y-6 flex-1">
              <div className="space-y-2 border-b border-border-light pb-5">
                <h2 className="font-serif text-3xl text-luxury-black">{service.name}</h2>
                <div className="flex items-center gap-4 text-sm">
                  <span className="font-medium text-luxury-black">
                    {formatINR(service.price, service.priceType)}
                  </span>
                  <span className="text-muted-grey inline-flex items-center gap-1 text-xs">
                    <Clock className="w-3.5 h-3.5 text-dark-gold" />
                    Approx. {service.durationMinutes} min
                  </span>
                </div>
                <p className="text-sm text-muted-grey leading-relaxed pt-2">
                  {service.description}
                </p>
              </div>

              <div>
                <h3 className="text-[11px] uppercase tracking-[0.2em] text-dark-gold mb-3 font-medium">
                  What&apos;s Included
                </h3>
                <ul className="space-y-2">
                  {service.included.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-luxury-black">
                      <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {service.recommendedAddOns && service.recommendedAddOns.length > 0 && (
                <div>
                  <h3 className="text-[11px] uppercase tracking-[0.2em] text-dark-gold mb-3 font-medium">
                    Recommended Add-Ons
                  </h3>
                  <div className="space-y-2">
                    {service.recommendedAddOns.map((addOnId) => {
                      const addOn = getServiceById(addOnId);
                      if (!addOn) return null;
                      const added = selectedServiceIds.includes(addOn.id);
                      return (
                        <button
                          key={addOn.id}
                          type="button"
                          onClick={() => toggleService(addOn.id)}
                          className="w-full p-3 border border-border-light bg-warm-white hover:border-gold flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                        >
                          <div>
                            <p className="text-sm text-luxury-black">{addOn.name}</p>
                            <p className="text-[11px] text-muted-grey">
                              {addOn.durationMinutes} min · {formatINR(addOn.price, addOn.priceType)}
                            </p>
                          </div>
                          <span className="w-7 h-7 rounded-full border border-border-light flex items-center justify-center">
                            {added ? (
                              <Check className="w-3.5 h-3.5 text-dark-gold" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-border-light bg-warm-white space-y-2.5 shrink-0">
              <button
                type="button"
                onClick={() => openBooking({ serviceIds: [service.id], step: 1 })}
                className="btn-luxury btn-luxury-dark w-full h-11 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer"
              >
                <span>{isSelected ? "Continue Booking" : "Book This Service"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={buildWhatsAppUrl(
                  buildQuickWhatsAppMessage("pricing", { services: [service.name] })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury btn-luxury-outline w-full h-10 text-[11px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 rounded-[2px]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Ask on WhatsApp</span>
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
