"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { MoveHorizontal, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  alt: string;
  useDemoBeforeTreatment?: boolean;
  className?: string;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  alt,
  useDemoBeforeTreatment = false,
  className,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <div className={cn("relative select-none", className)}>
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={() => setPosition(50)}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] border border-gold/30 cursor-ew-resize touch-none bg-charcoal"
      >
        {/* AFTER image (full base) */}
        <Image
          src={afterImage}
          alt={`${alt} — After`}
          fill
          sizes="(max-width: 1024px) 100vw, 520px"
          className="object-cover object-top pointer-events-none"
          draggable={false}
        />

        {/* BEFORE image (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src={beforeImage}
            alt={`${alt} — Before`}
            fill
            sizes="(max-width: 1024px) 100vw, 520px"
            className={cn(
              "object-cover object-top pointer-events-none",
              useDemoBeforeTreatment && "grayscale-[65%] contrast-[0.9] brightness-[0.92] scale-[1.03]"
            )}
            draggable={false}
          />
        </div>

        {/* Labels */}
        <span className="absolute top-4 left-4 bg-luxury-black/80 text-warm-white border border-gold/35 px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] pointer-events-none">
          Before
        </span>
        <span className="absolute top-4 right-4 bg-gold text-luxury-black px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] font-semibold pointer-events-none">
          After
        </span>

        {/* Divider line + handle */}
        <div
          className="absolute top-0 bottom-0 w-[1.5px] bg-gold pointer-events-none"
          style={{ left: `${position}%`, transform: "translateX(-50%)" }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-luxury-black border border-gold text-gold flex items-center justify-center shadow-lg">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Accessible range control */}
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(position)}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Compare before and after for ${alt}`}
          className="sr-only"
        />
      </div>

      {/* Reset control */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-warm-white/65">
        <span>Drag slider or double-click to reset</span>
        <button
          type="button"
          onClick={() => setPosition(50)}
          className="inline-flex items-center gap-1 text-gold hover:text-warm-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Center</span>
        </button>
      </div>
    </div>
  );
}
