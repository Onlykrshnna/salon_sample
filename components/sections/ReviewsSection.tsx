"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, Star } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { salonConfig } from "@/data/salon";
import { Reveal } from "@/components/animations/Reveal";

export function ReviewsSection() {
  const visibleReviews = salonConfig.demoMode
    ? testimonials
    : testimonials.filter((t) => !t.isSample);

  const [index, setIndex] = useState(0);

  // Gracefully hide in production when no verified testimonials exist
  if (visibleReviews.length === 0) return null;

  const current = visibleReviews[index % visibleReviews.length];

  return (
    <section className="bg-ivory py-16 sm:py-20 lg:py-24 border-b border-border-light paper-grain">
      <div className="max-w-[920px] mx-auto px-5 sm:px-8 text-center">
        <Reveal className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
            Client Notes
          </p>
          <h2 className="font-serif text-[38px] sm:text-[50px] text-luxury-black leading-[1.04] font-normal">
            Words from Our <em className="italic text-gold">Gentlemen.</em>
          </h2>
          {salonConfig.demoMode && (
            <p className="inline-block text-[10.5px] uppercase tracking-[0.16em] text-dark-gold border border-gold/50 px-3 py-1">
              Sample Testimonials · Replace with verified Google reviews before launch
            </p>
          )}
        </Reveal>

        <div className="mt-10 relative">
          <span
            className="font-serif text-[96px] leading-none text-gold/30 select-none block -mb-10"
            aria-hidden="true"
          >
            &ldquo;
          </span>

          <div className="min-h-[170px] flex flex-col items-center justify-center space-y-5">
            <div className="flex items-center gap-1 text-gold" aria-label={`${current.rating} out of 5 stars`}>
              {Array.from({ length: current.rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-gold" />
              ))}
            </div>

            <blockquote className="font-serif italic text-2xl sm:text-[28px] text-luxury-black leading-[1.4] max-w-2xl">
              {current.text}
            </blockquote>

            <div className="space-y-0.5">
              <p className="text-sm font-medium text-luxury-black">{current.name}</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-grey">
                {current.service} · {current.source}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + visibleReviews.length) % visibleReviews.length)}
              aria-label="Previous review"
              className="w-10 h-10 rounded-full border border-border-light flex items-center justify-center hover:border-luxury-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-muted-grey tracking-[0.18em] px-2">
              {index + 1} / {visibleReviews.length}
            </span>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % visibleReviews.length)}
              aria-label="Next review"
              className="w-10 h-10 rounded-full border border-border-light flex items-center justify-center hover:border-luxury-black transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {(salonConfig.googleReviewsUrl || salonConfig.googleWriteReviewUrl) && (
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              {salonConfig.googleReviewsUrl && (
                <a
                  href={salonConfig.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury btn-luxury-outline h-10 px-5 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
                >
                  <span>Read Google Reviews</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {salonConfig.googleWriteReviewUrl && (
                <a
                  href={salonConfig.googleWriteReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury btn-luxury-dark h-10 px-5 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
                >
                  <span>Write a Review</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
