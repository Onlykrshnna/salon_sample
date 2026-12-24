"use client";

import Link from "next/link";
import { ArrowUp, Instagram, Facebook, MessageCircle, MapPin } from "lucide-react";
import { BrandLogo, NawabMonogram, OrnamentalDivider } from "@/components/ui/BrandLogo";
import { salonConfig } from "@/data/salon";
import { useBooking } from "@/components/booking/BookingContext";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  const { openBooking } = useBooking();
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-ivory border-t border-border-light overflow-hidden paper-grain">
      {/* Subtle decorative watermark monogram */}
      <div
        className="pointer-events-none select-none absolute -right-16 -bottom-16 opacity-[0.045]"
        aria-hidden="true"
      >
        <NawabMonogram className="w-72 h-72" color="gold" />
      </div>

      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 pt-16 pb-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.85fr_0.9fr_1.15fr_1.15fr] gap-10 lg:gap-8">
          {/* Col 1: Brand */}
          <div className="space-y-4">
            <Link href="/" aria-label={salonConfig.name}>
              <BrandLogo />
            </Link>
            <p className="text-sm text-muted-grey leading-relaxed max-w-xs">
              {salonConfig.description}
            </p>
            <p className="text-[11px] uppercase tracking-[0.22em] text-dark-gold pt-1">
              {salonConfig.romanHindiTagline}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={buildWhatsAppUrl(buildQuickWhatsAppMessage("general"))}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 border border-border-light flex items-center justify-center text-luxury-black hover:border-dark-gold hover:text-dark-gold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              {salonConfig.instagram && (
                <a
                  href={salonConfig.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 border border-border-light flex items-center justify-center text-luxury-black hover:border-dark-gold hover:text-dark-gold transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {salonConfig.facebook && (
                <a
                  href={salonConfig.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 border border-border-light flex items-center justify-center text-luxury-black hover:border-dark-gold hover:text-dark-gold transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {salonConfig.googleReviewsUrl && (
                <a
                  href={salonConfig.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Google Business Profile"
                  className="w-9 h-9 border border-border-light flex items-center justify-center text-luxury-black hover:border-dark-gold hover:text-dark-gold transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-dark-gold font-medium mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-grey">
              <li><Link href="/" className="hover:text-luxury-black transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-luxury-black transition-colors">Our Story</Link></li>
              <li><Link href="/team" className="hover:text-luxury-black transition-colors">Meet Our Stylists</Link></li>
              <li><Link href="/transformations" className="hover:text-luxury-black transition-colors">Transformations</Link></li>
              <li><Link href="/wedding" className="hover:text-luxury-black transition-colors">Wedding Grooming</Link></li>
              <li><Link href="/contact" className="hover:text-luxury-black transition-colors">Contact & Location</Link></li>
            </ul>
          </div>

          {/* Col 3: Services */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-dark-gold font-medium mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-grey">
              <li><Link href="/services#hair" className="hover:text-luxury-black transition-colors">Precision Haircuts</Link></li>
              <li><Link href="/services#beard" className="hover:text-luxury-black transition-colors">Beard Sculpting</Link></li>
              <li><Link href="/services#treatments" className="hover:text-luxury-black transition-colors">Hair Spa & Champi</Link></li>
              <li><Link href="/services#skin" className="hover:text-luxury-black transition-colors">Luxury Facials</Link></li>
              <li><Link href="/services#colour" className="hover:text-luxury-black transition-colors">Hair Colour</Link></li>
              <li><Link href="/pricing" className="hover:text-luxury-black transition-colors">Full Pricing Menu</Link></li>
            </ul>
          </div>

          {/* Col 4: Contact */}
          <div>
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-dark-gold font-medium mb-4">
              Visit Us
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-grey leading-relaxed">
              <li>
                {salonConfig.address
                  ? `${salonConfig.address}, ${salonConfig.locality}, ${salonConfig.city} ${salonConfig.pincode}`
                  : `${salonConfig.locality}, ${salonConfig.city}, ${salonConfig.state} (Configure exact address)`}
              </li>
              <li>
                {salonConfig.phone ? (
                  <a href={`tel:${salonConfig.phone}`} className="hover:text-luxury-black transition-colors">
                    {salonConfig.phone}
                  </a>
                ) : (
                  <span className="text-muted-grey/90">{salonConfig.displayPhone}</span>
                )}
              </li>
              <li>
                {salonConfig.email ? (
                  <a href={`mailto:${salonConfig.email}`} className="hover:text-luxury-black transition-colors">
                    {salonConfig.email}
                  </a>
                ) : (
                  <span>{salonConfig.displayEmail}</span>
                )}
              </li>
            </ul>
          </div>

          {/* Col 5: Hours & CTA */}
          <div className="space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.22em] text-dark-gold font-medium">
              Hours (IST)
            </h3>
            <div className="text-sm text-muted-grey space-y-1.5">
              <p className="flex justify-between gap-2">
                <span>Mon – Fri</span>
                <span className="text-luxury-black">10:00 – 21:00</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Saturday</span>
                <span className="text-luxury-black">09:30 – 21:30</span>
              </p>
              <p className="flex justify-between gap-2">
                <span>Sunday</span>
                <span className="text-luxury-black">09:30 – 21:00</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="btn-luxury btn-luxury-dark w-full h-10 text-[11px] uppercase tracking-[0.16em] font-medium rounded-[2px] cursor-pointer"
            >
              <span>Request Appointment</span>
            </button>
          </div>
        </div>

        <OrnamentalDivider className="mt-12 mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-grey">
          <p>
            © {year} {salonConfig.name} — {salonConfig.subtitle}. All Rights Reserved.
            {salonConfig.demoMode && (
              <span className="ml-2 text-dark-gold font-medium">· Demo Preview</span>
            )}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-luxury-black transition-colors">
              Privacy Policy
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 hover:text-luxury-black transition-colors cursor-pointer uppercase tracking-[0.14em] text-[11px]"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
