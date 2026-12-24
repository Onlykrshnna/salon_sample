"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Check, Plus } from "lucide-react";
import { featuredServices } from "@/data/services";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { Reveal, GoldRule } from "@/components/animations/Reveal";
import { cn } from "@/lib/utils";

export function FeaturedServicesSection() {
  const { openServiceDrawer, toggleService, selectedServiceIds } = useBooking();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncButtons();
    emblaApi.on("select", syncButtons);
    emblaApi.on("reInit", syncButtons);
    return () => {
      emblaApi.off("select", syncButtons);
      emblaApi.off("reInit", syncButtons);
    };
  }, [emblaApi, syncButtons]);

  return (
    <section
      id="services"
      className="bg-warm-white py-16 sm:py-20 lg:py-24 overflow-hidden border-b border-border-light"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[27%_73%] gap-10 lg:gap-10 items-start">
          {/* Left editorial intro */}
          <Reveal className="space-y-5 lg:pr-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-dark-gold font-medium">
              Our Services
            </p>
            <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[48px] text-luxury-black leading-[1.04] font-normal">
              Precision in Every <em className="italic text-gold">Detail.</em>
            </h2>
            <GoldRule className="h-px w-12 bg-gold" />
            <p className="text-[15px] text-muted-grey leading-relaxed max-w-xs">
              From timeless classics to modern styles, discover grooming tailored to you.
            </p>

            <div className="pt-2 flex flex-col items-start gap-5">
              <Link
                href="/services"
                className="btn-luxury btn-luxury-outline h-11 px-6 rounded-[2px] text-[11px] font-medium uppercase tracking-[0.16em] inline-flex items-center gap-2 group"
              >
                <span>Explore All Services</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </Link>

              <div className="hidden lg:flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollPrev()}
                  disabled={!canPrev}
                  aria-label="Previous services"
                  className="w-10 h-10 rounded-full border border-border-light flex items-center justify-center text-luxury-black hover:border-luxury-black disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => emblaApi?.scrollNext()}
                  disabled={!canNext}
                  aria-label="Next services"
                  className="w-10 h-10 rounded-full border border-border-light flex items-center justify-center text-luxury-black hover:border-luxury-black disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Right: Embla Carousel */}
          <div className="min-w-0">
            <div ref={emblaRef} className="overflow-hidden">
              <div className="flex gap-4 sm:gap-5">
                {featuredServices.map((svc) => {
                  const selected = selectedServiceIds.includes(svc.id);
                  return (
                    <div
                      key={svc.id}
                      className="flex-[0_0_68%] sm:flex-[0_0_44%] lg:flex-[0_0_30%] xl:flex-[0_0_24%] min-w-0"
                    >
                      <article className="group h-full flex flex-col">
                        <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-charcoal">
                          {svc.image && (
                            <Image
                              src={svc.image}
                              alt={svc.name}
                              fill
                              sizes="(max-width: 640px) 68vw, (max-width: 1024px) 44vw, 260px"
                              className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-luxury-black/75 via-luxury-black/10 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                          {/* Quick add (+) button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleService(svc.id);
                            }}
                            aria-label={
                              selected
                                ? `Remove ${svc.name} from booking`
                                : `Add ${svc.name} to booking`
                            }
                            className={cn(
                              "absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer z-10",
                              selected
                                ? "bg-gold border-gold text-luxury-black"
                                : "bg-luxury-black/65 border-warm-white/40 text-warm-white hover:bg-gold hover:border-gold hover:text-luxury-black"
                            )}
                          >
                            {selected ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Clickable view details area */}
                          <button
                            type="button"
                            onClick={() => openServiceDrawer(svc)}
                            className="absolute inset-x-0 bottom-0 p-4 text-left text-warm-white cursor-pointer"
                          >
                            <span className="block w-8 h-px bg-gold mb-2 transition-all duration-300 group-hover:w-14" />
                            <h3 className="font-serif text-[22px] leading-tight">{svc.name}</h3>
                            <p className="text-[11.5px] text-warm-white/80 mt-1 flex items-center justify-between gap-2">
                              <span>From {formatINR(svc.price, svc.priceType)}</span>
                              <span className="text-gold">{svc.durationMinutes} min</span>
                            </p>
                          </button>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mobile arrows */}
            <div className="flex lg:hidden items-center justify-end gap-2 mt-5">
              <button
                type="button"
                onClick={() => emblaApi?.scrollPrev()}
                disabled={!canPrev}
                aria-label="Previous services"
                className="w-9 h-9 rounded-full border border-border-light flex items-center justify-center disabled:opacity-30 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => emblaApi?.scrollNext()}
                disabled={!canNext}
                aria-label="Next services"
                className="w-9 h-9 rounded-full border border-border-light flex items-center justify-center disabled:opacity-30 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
