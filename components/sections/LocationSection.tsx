"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Copy, MapPin, MessageCircle, Phone } from "lucide-react";
import { salonConfig } from "@/data/salon";
import { getLiveSalonStatus, type LiveOpenStatus } from "@/lib/booking";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Reveal } from "@/components/animations/Reveal";

export function LocationSection() {
  const [status, setStatus] = useState<LiveOpenStatus | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setStatus(getLiveSalonStatus());
  }, []);

  const displayAddress = salonConfig.address
    ? `${salonConfig.address}, ${salonConfig.locality}, ${salonConfig.city}, ${salonConfig.state} ${salonConfig.pincode}`
    : `${salonConfig.locality}, ${salonConfig.city}, ${salonConfig.state} (Sample Location — configure in data/salon.ts)`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section
      id="location"
      className="bg-warm-white py-16 sm:py-20 lg:py-24 border-b border-border-light"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-10 lg:gap-12 items-stretch">
          <Reveal className="flex flex-col justify-between gap-7">
            <div className="space-y-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
                Visit the House
              </p>
              <h2 className="font-serif text-[38px] sm:text-[50px] text-luxury-black leading-[1.04] font-normal">
                Your Next Look Starts <em className="italic text-gold">Here.</em>
              </h2>

              {status && (
                <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 border border-border-light bg-ivory">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      status.isOpen ? "bg-[#3d7a53]" : "bg-[#b45a46]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-luxury-black">{status.label}</span>
                  <span className="text-muted-grey">· {status.detail}</span>
                </div>
              )}
            </div>

            <div className="space-y-5 text-sm border-y border-border-light py-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-dark-gold shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-luxury-black leading-relaxed">{displayAddress}</p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-dark-gold hover:text-luxury-black cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? "Address Copied" : "Copy Address"}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-dark-gold shrink-0 mt-0.5" />
                <div className="text-muted-grey space-y-0.5">
                  <p>Mon – Fri: 10:00 AM – 9:00 PM</p>
                  <p>Saturday: 9:30 AM – 9:30 PM</p>
                  <p>Sunday: 9:30 AM – 9:00 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-dark-gold shrink-0 mt-0.5" />
                <div>
                  {salonConfig.phone ? (
                    <a
                      href={`tel:${salonConfig.phone}`}
                      className="text-luxury-black hover:text-dark-gold transition-colors"
                    >
                      {salonConfig.phone}
                    </a>
                  ) : (
                    <span className="text-muted-grey">{salonConfig.displayPhone}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {salonConfig.googleMapsDirections ? (
                <a
                  href={salonConfig.googleMapsDirections}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury btn-luxury-dark h-11 px-6 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
                >
                  <span>Get Directions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <a
                  href={buildWhatsAppUrl(buildQuickWhatsAppMessage("directions"))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-luxury btn-luxury-dark h-11 px-6 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
                >
                  <span>Request Location Pin</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={buildWhatsAppUrl(buildQuickWhatsAppMessage("general"))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury btn-luxury-outline h-11 px-5 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </Reveal>

          {/* Map Container */}
          <div className="relative min-h-[340px] lg:min-h-[420px] rounded-[4px] border border-border-light overflow-hidden bg-soft-beige flex items-center justify-center">
            {salonConfig.googleMapsEmbed ? (
              <iframe
                src={salonConfig.googleMapsEmbed}
                title={`${salonConfig.name} Location Map`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full border-0 min-h-[360px]"
                allowFullScreen
              />
            ) : (
              <div className="text-center p-8 max-w-md space-y-3 jali-pattern-light w-full h-full flex flex-col items-center justify-center">
                <div className="w-12 h-12 rounded-full border border-gold bg-ivory flex items-center justify-center text-dark-gold">
                  <MapPin className="w-5 h-5" />
                </div>
                <p className="font-serif text-2xl text-luxury-black">Google Map Embed Ready</p>
                <p className="text-xs text-muted-grey leading-relaxed">
                  Paste your verified Google Maps iframe URL into{" "}
                  <code>salonConfig.googleMapsEmbed</code> inside <code>data/salon.ts</code> to
                  display the live interactive map. No invented location is shown.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
