"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { faqs } from "@/data/faqs";
import { Reveal } from "@/components/animations/Reveal";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section id="faq" className="bg-ivory py-16 sm:py-20 lg:py-24 border-b border-border-light">
      <div className="max-w-[900px] mx-auto px-5 sm:px-8">
        <Reveal className="text-center space-y-3 mb-12">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Good to Know
          </p>
          <h2 className="font-serif text-[38px] sm:text-[50px] text-luxury-black leading-[1.04] font-normal">
            Before You <em className="italic text-gold">Visit.</em>
          </h2>
        </Reveal>

        <div className="divide-y divide-border-light border-y border-border-light">
          {faqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-6 text-left group cursor-pointer"
                >
                  <span className="font-serif text-[22px] sm:text-2xl text-luxury-black group-hover:text-dark-gold transition-colors leading-snug">
                    {item.question}
                  </span>
                  <span className="w-8 h-8 border border-border-light flex items-center justify-center shrink-0 text-dark-gold">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm text-muted-grey leading-relaxed max-w-2xl">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
