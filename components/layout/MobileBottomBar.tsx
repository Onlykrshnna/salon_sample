"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarCheck, Home, Image as ImageIcon, MapPin, Scissors } from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { openBooking, openMyBookings, savedBookingIds, summary } = useBooking();
  const hasSelection = summary.selectedServices.length > 0;
  const hasSavedBookings = savedBookingIds.length > 0;

  return (
    <div
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-warm-white/95 backdrop-blur-md border-t border-border-light pb-[env(safe-area-inset-bottom)]"
      role="navigation"
      aria-label="Mobile quick navigation"
    >
      <AnimatePresence mode="wait">
        {hasSelection ? (
          <motion.div
            key="cart-bar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="h-16 px-4 flex items-center justify-between gap-3 bg-luxury-black text-warm-white"
          >
            <div className="min-w-0">
              <p className="text-[11px] text-gold uppercase tracking-[0.14em] truncate">
                {summary.selectedServices.length}{" "}
                {summary.selectedServices.length === 1 ? "Service" : "Services"} Selected
              </p>
              <p className="text-sm font-medium">
                {formatINR(summary.totalPrice, summary.hasVariablePricing ? "starting" : "fixed")}{" "}
                <span className="text-warm-white/60 text-xs font-normal">
                  · {summary.totalDuration} min
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="h-11 px-4 bg-gold text-luxury-black text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 rounded-[2px] shrink-0 cursor-pointer"
            >
              <span>Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="nav-bar"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className="h-16 grid grid-cols-5 items-center px-1"
          >
            <Link
              href="/"
              className={cn(
                "flex flex-col items-center justify-center gap-1 h-12 text-[10px] uppercase tracking-[0.08em]",
                pathname === "/" ? "text-dark-gold font-semibold" : "text-muted-grey"
              )}
            >
              <Home className="w-4 h-4" strokeWidth={1.6} />
              <span>Home</span>
            </Link>
            <Link
              href="/services"
              className={cn(
                "flex flex-col items-center justify-center gap-1 h-12 text-[10px] uppercase tracking-[0.08em]",
                pathname === "/services" ? "text-dark-gold font-semibold" : "text-muted-grey"
              )}
            >
              <Scissors className="w-4 h-4" strokeWidth={1.6} />
              <span>Services</span>
            </Link>
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="flex flex-col items-center justify-center -mt-3 cursor-pointer"
              aria-label="Book appointment"
            >
              <span className="w-12 h-12 bg-luxury-black text-warm-white border border-gold/60 flex items-center justify-center text-[9.5px] uppercase tracking-[0.08em] font-semibold shadow-sm">
                Book
              </span>
            </button>
            {hasSavedBookings ? (
              <button
                type="button"
                onClick={openMyBookings}
                className="flex flex-col items-center justify-center gap-1 h-12 text-[10px] uppercase tracking-[0.06em] text-dark-gold font-medium cursor-pointer relative"
                aria-label="View my booking"
              >
                <span className="relative">
                  <CalendarCheck className="w-4 h-4" strokeWidth={1.7} />
                  <span
                    className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                </span>
                <span className="truncate max-w-full">My Booking</span>
              </button>
            ) : (
              <Link
                href="/transformations"
                className={cn(
                  "flex flex-col items-center justify-center gap-1 h-12 text-[10px] uppercase tracking-[0.08em]",
                  pathname === "/transformations" ? "text-dark-gold font-semibold" : "text-muted-grey"
                )}
              >
                <ImageIcon className="w-4 h-4" strokeWidth={1.6} />
                <span>Looks</span>
              </Link>
            )}
            <Link
              href="/contact"
              className={cn(
                "flex flex-col items-center justify-center gap-1 h-12 text-[10px] uppercase tracking-[0.08em]",
                pathname === "/contact" ? "text-dark-gold font-semibold" : "text-muted-grey"
              )}
            >
              <MapPin className="w-4 h-4" strokeWidth={1.6} />
              <span>Visit</span>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
