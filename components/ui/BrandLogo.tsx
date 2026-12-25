"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface NawabMonogramProps {
  className?: string;
  color?: "black" | "gold" | "white" | "current";
  showArch?: boolean;
}

/**
 * Custom architectural "N" monogram inspired by Indian haveli arch & fine brass craft.
 * Works cleanly in black, antique gold, white, or currentColor single-colour formats.
 */
export function NawabMonogram({
  className = "w-10 h-10",
  color = "black",
  showArch = true,
}: NawabMonogramProps) {
  const strokeMain =
    color === "gold"
      ? "#B69A68"
      : color === "white"
      ? "#FCFBF8"
      : color === "current"
      ? "currentColor"
      : "#111210";

  const strokeAccent =
    color === "white"
      ? "#B69A68"
      : color === "gold"
      ? "#806334"
      : color === "current"
      ? "currentColor"
      : "#A18452";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {showArch && (
        <path
          d="M11 55V29C11 16.85 20.4 7 32 7C43.6 7 53 16.85 53 29V55"
          stroke={color === "black" ? undefined : strokeAccent}
          className={color === "black" ? "nawab-monogram-accent" : undefined}
          strokeWidth="1.25"
        />
      )}
      {showArch && (
        <path
          d="M15.5 55V29.5C15.5 19.6 22.9 11.5 32 11.5C41.1 11.5 48.5 19.6 48.5 29.5V55"
          stroke={color === "black" ? undefined : strokeAccent}
          className={color === "black" ? "nawab-monogram-accent" : undefined}
          strokeWidth="0.6"
          strokeOpacity="0.55"
        />
      )}
      {/* Sharp architectural N letterform */}
      <path
        d="M22.5 46V20.5L41.5 46V20.5"
        stroke={color === "black" ? undefined : strokeMain}
        className={color === "black" ? "nawab-monogram-main" : undefined}
        strokeWidth="2.15"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Subtle diamond jewel crest at apex */}
      <path
        d="M32 3L34 5.5L32 8L30 5.5L32 3Z"
        fill={color === "black" ? undefined : strokeAccent}
        className={color === "black" ? "nawab-monogram-accent-fill" : undefined}
      />
      {/* Crisp baseline */}
      <line
        x1="16"
        y1="50.5"
        x2="48"
        y2="50.5"
        stroke={color === "black" ? undefined : strokeAccent}
        className={color === "black" ? "nawab-monogram-accent" : undefined}
        strokeWidth="0.85"
      />
    </svg>
  );
}

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export function BrandLogo({ variant = "dark", compact = false, className }: BrandLogoProps) {
  const isLight = variant === "light";
  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <NawabMonogram
        className={compact ? "w-8 h-8" : "w-10 h-10 md:w-11 md:h-11"}
        color={isLight ? "white" : "black"}
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-medium tracking-[0.26em] uppercase",
            compact ? "text-lg" : "text-xl md:text-[22px]",
            isLight ? "text-warm-white" : "text-luxury-black"
          )}
        >
          NAWAB
        </span>
        <span
          className={cn(
            "text-[8.5px] md:text-[9px] uppercase tracking-[0.28em] mt-1 font-medium",
            isLight ? "text-gold" : "text-dark-gold"
          )}
        >
          The Grooming House
        </span>
      </span>
    </span>
  );
}

export function OrnamentalDivider({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn("flex items-center justify-center gap-4", className)}
      aria-hidden="true"
    >
      <span
        className={cn(
          "h-px flex-1 max-w-[140px]",
          tone === "dark" ? "bg-gold/30" : "bg-border-light"
        )}
      />
      <svg width="26" height="10" viewBox="0 0 26 10" fill="none">
        <path
          d="M1 5H8L13 1L18 5H25"
          stroke={tone === "dark" ? "#B69A68" : "#A18452"}
          strokeWidth="0.9"
        />
        <path
          d="M8 5L13 9L18 5"
          stroke={tone === "dark" ? "#B69A68" : "#A18452"}
          strokeWidth="0.9"
        />
        <circle cx="13" cy="5" r="1.1" fill={tone === "dark" ? "#B69A68" : "#A18452"} />
      </svg>
      <span
        className={cn(
          "h-px flex-1 max-w-[140px]",
          tone === "dark" ? "bg-gold/30" : "bg-border-light"
        )}
      />
    </div>
  );
}

/* Custom brass line icons for the trust strip */
export function BarberChairIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M12 6H24V15C24 16.1 23.1 17 22 17H14C12.9 17 12 16.1 12 15V6Z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M10 19H26V22C26 23.1 25.1 24 24 24H12C10.9 24 10 23.1 10 22V19Z" stroke="currentColor" strokeWidth="1.25" />
      <path d="M8 15H11M25 15H28" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
      <path d="M18 24V30M12 30H24M14 27H22" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
      <path d="M15 3.5H21" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

export function ScissorsIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <circle cx="10.5" cy="11.5" r="3.5" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="10.5" cy="24.5" r="3.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M13.5 13.5L28.5 23.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
      <path d="M13.5 22.5L28.5 12.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
      <circle cx="19" cy="18" r="1" fill="currentColor" />
    </svg>
  );
}

export function CalendarIconCustom({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="8" width="24" height="22" stroke="currentColor" strokeWidth="1.25" />
      <line x1="6" y1="14" x2="30" y2="14" stroke="currentColor" strokeWidth="1.25" />
      <line x1="12" y1="5" x2="12" y2="10" stroke="currentColor" strokeWidth="1.25" />
      <line x1="24" y1="5" x2="24" y2="10" stroke="currentColor" strokeWidth="1.25" />
      <path d="M14 22L17 25L23 19" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

export function ShieldIconCustom({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path
        d="M18 4L29 8.5V17.5C29 24.3 24.2 29.4 18 32C11.8 29.4 7 24.3 7 17.5V8.5L18 4Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path d="M13.5 18L16.8 21.3L23 15" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
