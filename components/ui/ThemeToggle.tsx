"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "nawab_theme_v1";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle({
  className,
  showLabel = false,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        applyTheme(saved);
      } else {
        setTheme("light");
        applyTheme("light");
      }
    } catch {
      setTheme("light");
      applyTheme("light");
    }

    // Keep multiple ThemeToggle buttons on the same page in sync
    const onThemeEvent = (e: Event) => {
      const next = (e as CustomEvent<Theme>).detail;
      if (next === "dark" || next === "light") {
        setTheme(next);
      }
    };
    window.addEventListener("nawab-theme-change", onThemeEvent);
    return () => window.removeEventListener("nawab-theme-change", onThemeEvent);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent<Theme>("nawab-theme-change", { detail: next }));
  };

  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "theme-toggle-btn group relative inline-flex items-center justify-center gap-2 border border-border-light bg-warm-white text-luxury-black hover:border-gold transition-all duration-300 cursor-pointer shrink-0 rounded-full",
        showLabel ? "h-9 px-3.5 text-[11px] uppercase tracking-[0.14em]" : "w-9 h-9 sm:w-10 sm:h-10",
        className
      )}
    >
      <span className="relative w-4 h-4 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: -65, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 65, scale: 0.6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center text-gold"
            >
              <Sun className="w-4 h-4" strokeWidth={1.7} />
            </motion.span>
          ) : (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: 65, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -65, scale: 0.6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-center text-dark-gold group-hover:text-luxury-black transition-colors"
            >
              <Moon className="w-4 h-4" strokeWidth={1.7} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      {showLabel && <span>{isDark ? "Light" : "Dark"}</span>}
    </button>
  );
}
