"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { salonConfig } from "@/data/salon";

const SESSION_KEY = "nawab_preloader_shown_v1";

export function Preloader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1350);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] bg-luxury-black flex flex-col items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          {/* Top-center hairline rule */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-14 h-px bg-gold mb-7"
          />

          {/* Drawing SVG arch + N monogram */}
          <svg
            viewBox="0 0 64 64"
            fill="none"
            className="w-16 h-16 mb-5"
          >
            <motion.path
              d="M11 55V29C11 16.85 20.4 7 32 7C43.6 7 53 16.85 53 29V55"
              stroke="#B69A68"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M22.5 46V20.5L41.5 46V20.5"
              stroke="#FCFBF8"
              strokeWidth="2.1"
              strokeLinecap="square"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          <motion.p
            initial={{ opacity: 0, y: 8, letterSpacing: "0.42em" }}
            animate={{ opacity: 1, y: 0, letterSpacing: "0.34em" }}
            transition={{ duration: 0.45, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-3xl text-warm-white font-light uppercase"
          >
            {salonConfig.name}
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.55 }}
            className="mt-2 text-[10px] uppercase tracking-[0.34em] text-gold"
          >
            {salonConfig.subtitle}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
