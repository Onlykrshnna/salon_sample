"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Scissors } from "lucide-react";
import { salonConfig } from "@/data/salon";
import { useBooking } from "@/components/booking/BookingContext";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function AnnouncementBar() {
  const { openBooking } = useBooking();
  const activeItems = salonConfig.announcements.filter(
    (item) => !item.requiresFirstVisitDiscount || salonConfig.firstVisitDiscount.enabled
  );

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (activeItems.length <= 1) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeItems.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeItems.length]);

  if (activeItems.length === 0) return null;
  const current = activeItems[index % activeItems.length];

  const innerContent = (
    <span className="inline-flex items-center justify-center gap-2 text-[11px] sm:text-xs tracking-[0.12em] uppercase text-warm-white">
      <Scissors className="w-3 h-3 text-gold shrink-0" strokeWidth={1.6} aria-hidden="true" />
      <span className="truncate">{current.text}</span>
      {current.accent && (
        <span className="hidden sm:inline text-gold border-l border-gold/40 pl-2 text-[10px] tracking-[0.18em]">
          {current.accent}
        </span>
      )}
    </span>
  );

  return (
    <div className="bg-luxury-black text-warm-white h-8 sm:h-9 flex items-center justify-center px-4 overflow-hidden relative z-40">
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="w-full text-center"
        >
          {current.href ? (
            <Link href={current.href} className="inline-flex items-center hover:text-gold transition-colors">
              {innerContent}
            </Link>
          ) : current.action === "whatsapp" ? (
            <a
              href={buildWhatsAppUrl(buildQuickWhatsAppMessage("booking"))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center hover:text-gold transition-colors"
            >
              {innerContent}
            </a>
          ) : (
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="inline-flex items-center hover:text-gold transition-colors cursor-pointer"
            >
              {innerContent}
            </button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
