"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy, MessageCircle, X } from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

const OPTIONS: {
  id: "booking" | "pricing" | "hairstyle" | "wedding" | "directions" | "general";
  num: string;
  label: string;
}[] = [
  { id: "booking", num: "01", label: "Book an Appointment" },
  { id: "pricing", num: "02", label: "Ask About Pricing" },
  { id: "hairstyle", num: "03", label: "Discuss a Hairstyle" },
  { id: "wedding", num: "04", label: "Wedding Grooming Enquiry" },
  { id: "directions", num: "05", label: "Get Directions" },
  { id: "general", num: "06", label: "Speak to the Salon" },
];

export function FloatingWhatsApp() {
  const { summary, lookReference, bookingOpen } = useBooking();
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (bookingOpen) return null;

  const getMessage = (topic: (typeof OPTIONS)[number]["id"]) =>
    buildQuickWhatsAppMessage(topic, {
      services: summary.selectedServices.map((s) => s.name),
      lookName: lookReference?.name,
    });

  const handleCopy = async (id: (typeof OPTIONS)[number]["id"]) => {
    try {
      await navigator.clipboard.writeText(getMessage(id));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed right-4 bottom-20 lg:right-6 lg:bottom-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="w-[290px] sm:w-[310px] bg-warm-white border border-border-light shadow-lg overflow-hidden"
            role="dialog"
            aria-label="WhatsApp Quick Concierge"
          >
            <div className="bg-forest text-warm-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold">WhatsApp Concierge</p>
                <p className="font-serif text-xl leading-tight">How can we help?</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close WhatsApp menu"
                className="text-warm-white/75 hover:text-gold p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ul className="divide-y divide-border-light">
              {OPTIONS.map((opt) => {
                const msg = getMessage(opt.id);
                return (
                  <li key={opt.id} className="flex items-center hover:bg-ivory transition-colors">
                    <a
                      href={buildWhatsAppUrl(msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 px-4 py-2.5 flex items-center gap-3 text-sm text-luxury-black"
                    >
                      <span className="text-[10px] tracking-[0.14em] text-dark-gold font-medium">
                        {opt.num}
                      </span>
                      <span>{opt.label}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(opt.id)}
                      title="Copy message"
                      aria-label={`Copy ${opt.label} message`}
                      className="px-3 py-2.5 text-muted-grey hover:text-luxury-black cursor-pointer text-[10px]"
                    >
                      {copiedId === opt.id ? "Copied" : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close WhatsApp concierge" : "Open WhatsApp concierge"}
        aria-expanded={open}
        className="w-12 h-12 lg:w-[54px] lg:h-[54px] rounded-full bg-forest text-warm-white border border-gold/60 flex items-center justify-center shadow-md hover:bg-luxury-black transition-colors cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5 text-gold" />}
      </button>
    </div>
  );
}
