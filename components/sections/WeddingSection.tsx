"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Check, MessageCircle, X } from "lucide-react";
import { services } from "@/data/services";
import { formatINR } from "@/lib/pricing";
import { useBooking } from "@/components/booking/BookingContext";
import { buildQuickWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { OrnamentalDivider } from "@/components/ui/BrandLogo";
import { Reveal } from "@/components/animations/Reveal";
import { AnimatePresence, motion } from "motion/react";

const weddingPackages = services.filter((s) => s.category === "wedding");

export function WeddingSection() {
  const { openBooking } = useBooking();
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [weddingDate, setWeddingDate] = useState("");
  const [partyType, setPartyType] = useState<"groom" | "group">("groom");
  const [peopleCount, setPeopleCount] = useState(1);
  const [selectedPkg, setSelectedPkg] = useState("The Royal Groom");

  const getSuggestedSchedule = () => {
    if (!weddingDate) return null;
    const base = new Date(`${weddingDate}T10:00:00`);
    const fmt = (daysBefore: number) => {
      const dt = new Date(base.getTime() - daysBefore * 86400000);
      return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    };
    return [
      { timing: "3–4 weeks prior", date: fmt(24), note: "Style consultation, haircut trial & skincare review" },
      { timing: "7–10 days prior", date: fmt(8), note: "Hair spa, D-Tan treatment & facial brightening" },
      { timing: "2–3 days prior", date: fmt(2), note: "Final haircut, taper detailing & beard sculpting" },
      { timing: "Event morning", date: fmt(0), note: "Fresh hair wash, blow-dry & ceremony finishing" },
    ];
  };

  const schedule = getSuggestedSchedule();

  const sendWeddingEnquiry = () => {
    const extra = [
      `Package Interest: ${selectedPkg}`,
      `Booking Type: ${partyType === "groom" ? "Groom Only" : `Group (${peopleCount} people)`}`,
      weddingDate ? `Wedding Date: ${weddingDate}` : "Wedding Date: To be shared",
    ].join("\n");
    window.open(buildWhatsAppUrl(buildQuickWhatsAppMessage("wedding", { extra })), "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="wedding"
      className="bg-forest text-warm-white py-16 sm:py-20 lg:py-24 relative overflow-hidden jali-pattern-dark"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-14 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[0.82fr_1.18fr] gap-10 lg:gap-14 items-center">
          {/* Arch-framed editorial Indian groom photo */}
          <Reveal className="max-w-[440px] mx-auto lg:mx-0 w-full">
            <div className="relative p-3 border border-gold/40 rounded-t-[220px] rounded-b-[4px]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-[210px] rounded-b-[2px]">
                <Image
                  src="/images/wedding-groom.jpg"
                  alt="Indian groom styled in ivory embroidered sherwani inside NAWAB grooming suite"
                  fill
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover object-top"
                />
              </div>
            </div>
            <p className="text-center text-[10.5px] uppercase tracking-[0.24em] text-gold/90 mt-4">
              अंदाज़ अपना। पहचान अपनी।
            </p>
          </Reveal>

          {/* Editorial copy + 3 packages */}
          <Reveal className="space-y-8" delay={0.1}>
            <div className="space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-gold font-medium">
                Wedding &amp; Groom Collection
              </p>
              <h2 className="font-serif text-[38px] sm:text-[50px] lg:text-[56px] leading-[1.03] font-normal">
                For the Day All Eyes
                <br />
                Are on <em className="italic text-gold">You.</em>
              </h2>
              <p className="text-[15px] text-warm-white/80 leading-relaxed max-w-xl">
                From the first celebration to the final ceremony, discover an understated grooming
                ritual crafted for your biggest moments.
              </p>
            </div>

            <div className="divide-y divide-gold/25 border-y border-gold/25">
              {weddingPackages.map((pkg, idx) => (
                <div
                  key={pkg.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-md">
                    <div className="flex items-center gap-3">
                      <span className="text-[11px] tracking-[0.2em] text-gold">
                        0{idx + 1}
                      </span>
                      <h3 className="font-serif text-2xl sm:text-[26px] text-warm-white">
                        {pkg.name}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-[13px] text-warm-white/75 leading-relaxed">
                      {pkg.shortDescription}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <span className="font-serif text-2xl sm:text-[26px] text-gold">
                      {formatINR(pkg.price, "starting")}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBooking({ serviceIds: [pkg.id], step: 1 })}
                      className="text-[11px] uppercase tracking-[0.16em] text-warm-white/85 hover:text-gold underline underline-offset-4 cursor-pointer"
                    >
                      Select Package →
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => setPlannerOpen(true)}
                className="h-12 px-7 bg-gold text-luxury-black text-[11.5px] uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 rounded-[2px] hover:bg-warm-white transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Plan My Grooming</span>
              </button>
              <a
                href={buildWhatsAppUrl(buildQuickWhatsAppMessage("wedding"))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-luxury btn-luxury-gold-outline h-12 px-6 text-[11.5px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Talk to Our Team</span>
              </a>
              <Link
                href="/wedding"
                className="text-xs uppercase tracking-[0.16em] text-gold hover:text-warm-white ml-1 transition-colors"
              >
                Explore Details <ArrowRight className="inline w-3.5 h-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Wedding Grooming Planner Modal */}
      <AnimatePresence>
        {plannerOpen && (
          <div
            className="fixed inset-0 z-[115] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Wedding Grooming Planner"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPlannerOpen(false)}
              className="fixed inset-0 bg-luxury-black/75 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="relative z-10 w-full max-w-[580px] max-h-[90vh] overflow-y-auto bg-ivory text-luxury-black border border-gold/50 p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10.5px] uppercase tracking-[0.22em] text-dark-gold">
                    Groom Scheduler
                  </p>
                  <h3 className="font-serif text-3xl">Plan My Wedding Grooming</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPlannerOpen(false)}
                  aria-label="Close planner"
                  className="w-9 h-9 border border-border-light flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                    Wedding Date
                  </span>
                  <input
                    type="date"
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="w-full h-11 px-3 bg-warm-white border border-border-light text-sm outline-none focus:border-luxury-black"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                    Preferred Package
                  </span>
                  <select
                    value={selectedPkg}
                    onChange={(e) => setSelectedPkg(e.target.value)}
                    className="w-full h-11 px-3 bg-warm-white border border-border-light text-sm outline-none focus:border-luxury-black"
                  >
                    {weddingPackages.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({formatINR(p.price, "starting")})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPartyType("groom");
                    setPeopleCount(1);
                  }}
                  className={`h-11 border text-xs uppercase tracking-[0.14em] cursor-pointer ${
                    partyType === "groom"
                      ? "bg-luxury-black text-warm-white border-luxury-black"
                      : "bg-warm-white border-border-light text-luxury-black"
                  }`}
                >
                  Groom Only
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPartyType("group");
                    setPeopleCount((c) => Math.max(2, c));
                  }}
                  className={`h-11 border text-xs uppercase tracking-[0.14em] cursor-pointer ${
                    partyType === "group"
                      ? "bg-luxury-black text-warm-white border-luxury-black"
                      : "bg-warm-white border-border-light text-luxury-black"
                  }`}
                >
                  Groom + Group
                </button>
              </div>

              {partyType === "group" && (
                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                    Number of Guests
                  </span>
                  <input
                    type="number"
                    min={2}
                    max={15}
                    value={peopleCount}
                    onChange={(e) => setPeopleCount(Math.max(2, Number(e.target.value) || 2))}
                    className="w-28 h-10 px-3 bg-warm-white border border-border-light text-sm outline-none"
                  />
                </label>
              )}

              {schedule && (
                <div className="bg-warm-white border border-border-light p-4 space-y-3">
                  <p className="text-[10.5px] uppercase tracking-[0.2em] text-dark-gold font-medium">
                    Suggested Grooming Timeline
                  </p>
                  <ul className="space-y-2.5 text-xs">
                    {schedule.map((row) => (
                      <li key={row.timing} className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-gold shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-luxury-black">{row.date}</span>{" "}
                          <span className="text-dark-gold">({row.timing})</span> —{" "}
                          <span className="text-muted-grey">{row.note}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <OrnamentalDivider />

              <button
                type="button"
                onClick={sendWeddingEnquiry}
                className="btn-luxury btn-luxury-dark w-full h-12 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Wedding Enquiry on WhatsApp</span>
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
