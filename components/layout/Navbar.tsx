"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarCheck, Instagram, MapPin, MessageCircle, X } from "lucide-react";
import { BrandLogo, OrnamentalDivider } from "@/components/ui/BrandLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useBooking } from "@/components/booking/BookingContext";
import { salonConfig } from "@/data/salon";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "Our Story" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing" },
  { href: "/transformations", label: "Transformations" },
  { href: "/contact", label: "Contact" },
];

const DRAWER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/pricing", label: "Pricing Menu" },
  { href: "/transformations", label: "Transformations" },
  { href: "/wedding", label: "Wedding Grooming" },
  { href: "/team", label: "Meet Our Stylists" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact & Visit" },
];

export function Navbar() {
  const pathname = usePathname();
  const { openBooking, openMyBookings, savedBookingIds, summary } = useBooking();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          scrolled
            ? "bg-ivory/95 backdrop-blur-md border-b border-border-light h-16 md:h-[74px]"
            : "bg-ivory border-b border-border-light/60 h-[68px] md:h-[86px]"
        )}
      >
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-10 xl:px-14 flex items-center justify-between gap-4">
          {/* Left: Logo */}
          <Link href="/" className="shrink-0 focus-visible:outline-offset-4" aria-label={`${salonConfig.name} Home`}>
            <span className="hidden sm:inline-flex">
              <BrandLogo />
            </span>
            <span className="sm:hidden inline-flex">
              <BrandLogo compact />
            </span>
          </Link>

          {/* Center: Desktop Nav */}
          <nav className="hidden xl:flex items-center gap-7" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1 text-[12.5px] font-medium tracking-[0.12em] uppercase transition-colors",
                    active ? "text-luxury-black" : "text-muted-grey hover:text-luxury-black"
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-gold transition-transform duration-300 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {savedBookingIds.length > 0 && (
              <button
                type="button"
                onClick={openMyBookings}
                className="hidden sm:inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-3.5 border border-gold/60 bg-warm-white text-luxury-black hover:border-gold text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em] font-medium transition-colors cursor-pointer rounded-[2px]"
                aria-label="View my bookings"
              >
                <CalendarCheck className="w-3.5 h-3.5 text-dark-gold" />
                <span className="hidden md:inline">My Booking</span>
                {savedBookingIds.length > 1 && (
                  <span className="inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 bg-gold text-luxury-black text-[9.5px] font-semibold">
                    {savedBookingIds.length}
                  </span>
                )}
              </button>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={() => openBooking({ step: 0 })}
              className="btn-luxury btn-luxury-dark h-9 sm:h-10 px-4 sm:px-6 rounded-[2px] text-[11px] sm:text-xs font-medium uppercase tracking-[0.16em] cursor-pointer inline-flex items-center gap-2"
            >
              <span>Book Now</span>
              {summary.selectedServices.length > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 bg-gold text-luxury-black text-[10px] font-semibold">
                  {summary.selectedServices.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="w-10 h-10 flex flex-col items-end justify-center gap-[6px] group cursor-pointer"
            >
              <span className="w-7 h-[1.5px] nav-bar-line group-hover:bg-gold transition-colors" />
              <span className="w-5 h-[1.5px] nav-bar-line group-hover:w-7 group-hover:bg-gold transition-all duration-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-height editorial side drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-luxury-black/60 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-[680px] bg-ivory border-l border-border-light flex flex-col overflow-y-auto"
            >
              <div className="h-[74px] px-6 sm:px-10 border-b border-border-light flex items-center justify-between shrink-0">
                <BrandLogo compact />
                <div className="flex items-center gap-2.5">
                  <ThemeToggle showLabel />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-10 h-10 border border-border-light flex items-center justify-center hover:border-luxury-black transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr]">
                {/* Editorial links */}
                <nav className="p-6 sm:p-10 flex flex-col justify-between" aria-label="Drawer Navigation">
                  <ul className="space-y-3 sm:space-y-4">
                    {DRAWER_LINKS.map((link, idx) => {
                      const active = pathname === link.href;
                      return (
                        <motion.li
                          key={link.href}
                          initial={{ opacity: 0, x: 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: 0.08 + idx * 0.04,
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        >
                          <Link
                            href={link.href}
                            className={cn(
                              "group inline-flex items-center gap-3 font-serif text-3xl sm:text-[34px] leading-tight transition-colors",
                              active ? "text-dark-gold italic" : "text-luxury-black hover:text-dark-gold"
                            )}
                          >
                            <span className="text-[11px] font-sans tracking-[0.2em] text-muted-grey">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <span>{link.label}</span>
                          </Link>
                        </motion.li>
                      );
                    })}
                  </ul>

                  <div className="mt-10 pt-6 border-t border-border-light space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.24em] text-dark-gold">
                      {salonConfig.romanHindiTagline}
                    </p>
                    <p className="text-xs text-muted-grey">{salonConfig.hindiTagline}</p>
                  </div>
                </nav>

                {/* Interior photo + info */}
                <div className="bg-charcoal text-warm-white p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-gold/25">
                    <Image
                      src="/images/salon-interior.jpg"
                      alt={`${salonConfig.name} luxury interior`}
                      fill
                      sizes="(max-width: 768px) 100vw, 280px"
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-4 text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-gold mb-1">Hours (IST)</p>
                      <p className="text-warm-white/90">Mon – Fri: 10:00 AM – 9:00 PM</p>
                      <p className="text-warm-white/90">Sat: 9:30 AM – 9:30 PM · Sun: 9:30 AM – 9:00 PM</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.22em] text-gold mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Location
                      </p>
                      <p className="text-warm-white/80 leading-relaxed">
                        {salonConfig.address
                          ? `${salonConfig.address}, ${salonConfig.city}`
                          : `${salonConfig.locality}, ${salonConfig.city} (Sample — configure address)`}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <OrnamentalDivider tone="dark" className="mb-3" />
                    <a
                      href={buildWhatsAppUrl(buildQuickWhatsAppMessage("booking"))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-luxury btn-luxury-gold-outline w-full h-11 px-4 rounded-[2px] text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Concierge</span>
                    </a>
                    {salonConfig.instagram && (
                      <a
                        href={salonConfig.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-10 text-warm-white/80 hover:text-gold text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors"
                      >
                        <Instagram className="w-3.5 h-3.5" />
                        <span>Instagram</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
