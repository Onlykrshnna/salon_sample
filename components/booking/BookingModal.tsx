"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  Loader2,
  MessageCircle,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { SERVICE_CATEGORIES, services, type ServiceCategory } from "@/data/services";
import { stylists } from "@/data/stylists";
import { salonConfig } from "@/data/salon";
import { formatDuration, formatINR } from "@/lib/pricing";
import {
  downloadGroomingReminderICS,
  formatReadableDate,
  generatePreferredTimeSlots,
  getHoursForDate,
  getKolkataNow,
  normalizeIndianPhone,
} from "@/lib/booking";
import {
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
  isWhatsAppConfigured,
} from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const STEPS = [
  "Services",
  "Stylist",
  "Date & Time",
  "Your Details",
  "Review",
];

interface SavedBookingReceipt {
  id: string;
  status: string;
  stylistId: string;
  stylistName: string;
  date: string;
  time: string;
  timeLabel: string;
  durationMinutes: number;
  estimatedTotalInr: number;
  hasVariablePricing: boolean;
  whatsappMessage: string;
}

function buildNextDays(
  count = 21
): { dateStr: string; dayShort: string; dateNum: string; monthShort: string; closed: boolean }[] {
  const now = getKolkataNow();
  const [y, m, d] = now.dateStr.split("-").map(Number);
  const result = [];
  for (let i = 0; i < count; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i, 12, 0, 0));
    const yyyy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(dt.getUTCDate()).padStart(2, "0");
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const hours = getHoursForDate(dateStr);
    result.push({
      dateStr,
      dayShort: dt.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
      dateNum: String(dt.getUTCDate()),
      monthShort: dt.toLocaleDateString("en-IN", { month: "short", timeZone: "UTC" }),
      closed: Boolean(hours.closed),
    });
  }
  return result;
}

export function BookingModal() {
  const {
    bookingOpen,
    bookingStep,
    setBookingStep,
    closeBooking,
    selectedServiceIds,
    toggleService,
    removeService,
    replaceServicesWithPackage,
    selectedStylistId,
    setSelectedStylistId,
    lookReference,
    addSavedBookingId,
    openMyBookings,
    summary,
  } = useBooking();

  const [serviceTab, setServiceTab] = useState<ServiceCategory>("hair");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [name, setName] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [occasion, setOccasion] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedReceipt, setSavedReceipt] = useState<SavedBookingReceipt | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Live availability state from GET /api/availability
  const [freeSlotValues, setFreeSlotValues] = useState<Set<string> | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityRefreshTick, setAvailabilityRefreshTick] = useState(0);

  const upcomingDays = useMemo(() => buildNextDays(21), []);
  const serviceIdsKey = useMemo(() => [...selectedServiceIds].sort().join(","), [selectedServiceIds]);

  // Pre-select earliest open date on open
  useEffect(() => {
    if (bookingOpen && !selectedDate) {
      const firstOpen = upcomingDays.find((d) => !d.closed);
      if (firstOpen) setSelectedDate(firstOpen.dateStr);
    }
    if (!bookingOpen) {
      setErrorMsg(null);
      setSubmitting(false);
    }
  }, [bookingOpen, selectedDate, upcomingDays]);

  // Escape key closes modal
  useEffect(() => {
    if (!bookingOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeBooking();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bookingOpen, closeBooking]);

  const refreshAvailability = useCallback(() => {
    setAvailabilityRefreshTick((t) => t + 1);
  }, []);

  // Fetch live free start times from GET /api/availability whenever date/stylist/services change
  useEffect(() => {
    if (!bookingOpen || !selectedDate || savedReceipt) return;

    const controller = new AbortController();
    setAvailabilityLoading(true);
    setAvailabilityError(null);

    const params = new URLSearchParams({
      date: selectedDate,
      stylist: selectedStylistId || "any",
    });
    if (serviceIdsKey) {
      params.set("serviceIds", serviceIdsKey);
    }

    fetch(`/api/availability?${params.toString()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || "Unable to load live availability.");
        }
        const free = new Set<string>(
          Array.isArray(data?.slots)
            ? data.slots.map((s: { value: string }) => s.value)
            : []
        );
        setFreeSlotValues(free);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setFreeSlotValues(null);
        setAvailabilityError(
          err instanceof Error ? err.message : "Could not check live slot availability."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAvailabilityLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    bookingOpen,
    selectedDate,
    selectedStylistId,
    serviceIdsKey,
    savedReceipt,
    availabilityRefreshTick,
  ]);

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];
    const base = generatePreferredTimeSlots(selectedDate, summary.totalDuration || 30);
    if (!freeSlotValues) return base;
    return base.map((slot) => {
      if (slot.disabled) return slot;
      if (!freeSlotValues.has(slot.value)) {
        return {
          ...slot,
          disabled: true,
          reason: "Booked",
        };
      }
      return slot;
    });
  }, [selectedDate, summary.totalDuration, freeSlotValues]);

  // Clear selected time if it becomes unavailable after refresh or duration change
  useEffect(() => {
    if (!selectedTime || availabilityLoading) return;
    const match = timeSlots.find((s) => s.value === selectedTime);
    if (!match || match.disabled) {
      setSelectedTime("");
    }
  }, [timeSlots, selectedTime, availabilityLoading]);

  const selectedStylist = stylists.find((s) => s.id === selectedStylistId);
  const selectedTimeLabel = timeSlots.find((s) => s.value === selectedTime)?.label ?? selectedTime;
  const availableSlotCount = useMemo(
    () => timeSlots.filter((s) => !s.disabled).length,
    [timeSlots]
  );

  const handleNext = () => {
    setErrorMsg(null);
    if (bookingStep === 0) {
      if (selectedServiceIds.length === 0) {
        setErrorMsg("Please select at least one service to continue.");
        return;
      }
      if (summary.overlapPairs.length > 0) {
        setErrorMsg(
          `Please remove ${summary.overlapPairs[0].duplicateItem.name} since it is already included in ${summary.overlapPairs[0].packageItem.name}.`
        );
        return;
      }
      setBookingStep(1);
    } else if (bookingStep === 1) {
      setBookingStep(2);
    } else if (bookingStep === 2) {
      if (!selectedDate) {
        setErrorMsg("Please select your preferred date.");
        return;
      }
      if (availabilityLoading) {
        setErrorMsg("Please wait while we finish checking live slot availability.");
        return;
      }
      if (!selectedTime) {
        setErrorMsg("Please select an available time slot.");
        return;
      }
      setBookingStep(3);
    } else if (bookingStep === 3) {
      if (name.trim().length < 2) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      const phoneCheck = normalizeIndianPhone(phoneInput);
      if (!phoneCheck.valid) {
        setErrorMsg(phoneCheck.error ?? "Please enter a valid mobile number.");
        return;
      }
      setBookingStep(4);
    }
  };

  const handleSubmitBooking = async () => {
    setErrorMsg(null);
    const phoneCheck = normalizeIndianPhone(phoneInput);
    if (!phoneCheck.valid) {
      setErrorMsg(phoneCheck.error ?? "Please enter a valid mobile number.");
      setBookingStep(3);
      return;
    }

    setSubmitting(true);
    try {
      // Never send price or duration from the client — server recalculates both from lib/pricing.ts
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phoneCheck.normalized,
          serviceIds: selectedServiceIds,
          stylistId: selectedStylistId || "any",
          date: selectedDate,
          time: selectedTime,
          occasion: occasion.trim() || undefined,
          notes: notes.trim() || undefined,
          lookReferenceName: lookReference?.name || undefined,
        }),
      });

      const data = await res.json();

      if (res.status === 409) {
        setSelectedTime("");
        setErrorMsg(
          data?.error ||
            "That slot was just taken. We refreshed available times — please pick another slot."
        );
        refreshAvailability();
        setBookingStep(2);
        return;
      }

      if (!res.ok) {
        setErrorMsg(data?.error || "Could not submit your booking request. Please try again.");
        return;
      }

      const shortRef = String(data.id).slice(0, 8).toUpperCase();
      const waMessage = buildBookingWhatsAppMessage({
        customerName: name.trim(),
        phone: phoneCheck.normalized,
        services: summary.selectedServices,
        stylistName: data.stylistName,
        preferredDateDisplay: formatReadableDate(data.date),
        preferredTimeDisplay: data.timeLabel,
        totalPrice: data.estimatedTotalInr,
        hasVariablePricing: Boolean(data.hasVariablePricing),
        totalDuration: data.durationMinutes,
        occasion,
        notes: [notes.trim(), `Booking Ref: ${shortRef}`].filter(Boolean).join("\n"),
        lookReferenceName: lookReference?.name,
        lookReferenceUrl: lookReference?.url,
      });

      // Persist ONLY the appointment UUID in localStorage (no name, phone, or notes)
      if (data?.id) {
        addSavedBookingId(String(data.id));
      }

      setSavedReceipt({
        id: String(data.id),
        status: String(data.status || "pending"),
        stylistId: String(data.stylistId),
        stylistName: String(data.stylistName),
        date: String(data.date),
        time: String(data.time),
        timeLabel: String(data.timeLabel),
        durationMinutes: Number(data.durationMinutes),
        estimatedTotalInr: Number(data.estimatedTotalInr),
        hasVariablePricing: Boolean(data.hasVariablePricing),
        whatsappMessage: waMessage,
      });
    } catch {
      setErrorMsg("Network error while saving your request. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyDetails = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadReminder = (weeks: number) => {
    const baseDate = savedReceipt?.date || selectedDate;
    const base = baseDate ? new Date(`${baseDate}T11:00:00`) : new Date();
    const target = new Date(base.getTime() + weeks * 7 * 24 * 60 * 60 * 1000);
    downloadGroomingReminderICS({
      title: `Time for a fresh cut at ${salonConfig.name}`,
      description: `Recommended grooming follow-up (${weeks} weeks after your last visit). Request a slot on our website or WhatsApp.`,
      targetDate: target,
      durationMinutes: savedReceipt?.durationMinutes || summary.totalDuration || 45,
    });
  };

  const handleBookAnother = () => {
    setSavedReceipt(null);
    setSelectedTime("");
    setErrorMsg(null);
    setBookingStep(2);
    refreshAvailability();
  };

  const categoryServices = services.filter((s) => s.category === serviceTab);
  const waConfigured = isWhatsAppConfigured();

  return (
    <AnimatePresence>
      {bookingOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-end lg:items-center justify-center p-0 lg:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Request an Appointment"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeBooking}
            className="fixed inset-0 bg-luxury-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 28 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[1040px] max-h-[94dvh] lg:max-h-[88vh] bg-ivory border border-border-light rounded-t-[14px] lg:rounded-[12px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-border-light bg-warm-white flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-dark-gold">
                  {salonConfig.name} · Appointment Request
                </p>
                <h2 className="font-serif text-2xl sm:text-[26px] text-luxury-black leading-tight">
                  {savedReceipt ? "Appointment Request Saved" : "Reserve Your Chair"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeBooking}
                aria-label="Close booking dialog"
                className="w-9 h-9 border border-border-light flex items-center justify-center hover:border-luxury-black transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step Indicator */}
            {!savedReceipt && (
              <div className="px-5 sm:px-7 py-3 border-b border-border-light bg-ivory overflow-x-auto shrink-0">
                <div className="flex items-center gap-2 min-w-max">
                  {STEPS.map((label, idx) => {
                    const active = idx === bookingStep;
                    const done = idx < bookingStep;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          if (idx <= bookingStep) setBookingStep(idx);
                        }}
                        className={cn(
                          "inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 transition-colors",
                          active
                            ? "text-luxury-black font-semibold border-b border-gold"
                            : done
                            ? "text-dark-gold cursor-pointer"
                            : "text-muted-grey cursor-default"
                        )}
                      >
                        <span
                          className={cn(
                            "w-5 h-5 text-[10px] flex items-center justify-center border",
                            active
                              ? "border-luxury-black bg-luxury-black text-warm-white"
                              : done
                              ? "border-gold bg-gold/20 text-dark-gold"
                              : "border-border-light text-muted-grey"
                          )}
                        >
                          {done ? <Check className="w-3 h-3" /> : idx + 1}
                        </span>
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Main Body */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-[1.45fr_0.95fr]">
              {/* Left Panel: Steps or Saved Receipt */}
              <div className="p-5 sm:p-7 space-y-5">
                {savedReceipt ? (
                  <div className="space-y-6 py-2">
                    <div className="flex items-start gap-4 p-5 bg-forest text-warm-white border border-gold/40">
                      <div className="w-10 h-10 bg-gold text-luxury-black flex items-center justify-center shrink-0">
                        <Check className="w-5 h-5" />
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-gold">
                          Ref #{savedReceipt.id.slice(0, 8).toUpperCase()} · Status:{" "}
                          {savedReceipt.status}
                        </p>
                        <h3 className="font-serif text-2xl">We&apos;ve held your requested slot</h3>
                        <p className="text-sm text-warm-white/80 leading-relaxed">
                          Your request has been saved as <strong>pending</strong>. Our team will
                          confirm your appointment shortly.
                        </p>
                      </div>
                    </div>

                    <div className="p-4 bg-warm-white border border-border-light space-y-2.5 text-sm">
                      <div className="flex justify-between gap-4 border-b border-border-light pb-2">
                        <span className="text-muted-grey">Assigned Stylist</span>
                        <span className="font-medium text-luxury-black">
                          {savedReceipt.stylistName}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border-light pb-2">
                        <span className="text-muted-grey">Date &amp; Time</span>
                        <span className="font-medium text-luxury-black">
                          {formatReadableDate(savedReceipt.date)} · {savedReceipt.timeLabel}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border-light pb-2">
                        <span className="text-muted-grey">Duration</span>
                        <span className="font-medium text-luxury-black">
                          {formatDuration(savedReceipt.durationMinutes)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <span className="text-muted-grey">Estimated Total</span>
                        <span className="font-medium text-luxury-black">
                          {formatINR(
                            savedReceipt.estimatedTotalInr,
                            savedReceipt.hasVariablePricing ? "starting" : "fixed"
                          )}
                        </span>
                      </div>
                    </div>

                    {!waConfigured && (
                      <div className="p-3 bg-soft-beige border border-gold/50 text-xs text-luxury-black flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-dark-gold shrink-0 mt-0.5" />
                        <span>
                          Optional WhatsApp shortcut is in demo mode: set{" "}
                          <code>salonConfig.whatsapp</code> in <code>data/salon.ts</code> to route
                          messages directly to the salon number.
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <a
                        href={buildWhatsAppUrl(savedReceipt.whatsappMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-luxury btn-luxury-dark h-11 px-5 text-xs uppercase tracking-[0.15em] inline-flex items-center gap-2 rounded-[2px]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Message the Salon</span>
                      </a>
                      <button
                        type="button"
                        onClick={openMyBookings}
                        className="btn-luxury btn-luxury-outline h-11 px-5 text-xs uppercase tracking-[0.15em] inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
                      >
                        <span>My Booking</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyDetails(savedReceipt.whatsappMessage)}
                        className="btn-luxury btn-luxury-outline h-11 px-5 text-xs uppercase tracking-[0.15em] inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                        <span>{copied ? "Copied!" : "Copy Details"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBookAnother}
                        className="h-11 px-4 text-xs uppercase tracking-[0.14em] text-muted-grey hover:text-luxury-black cursor-pointer"
                      >
                        Book Another
                      </button>
                    </div>

                    {/* Visit Again Reminder */}
                    <div className="pt-5 border-t border-border-light">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-dark-gold flex items-center gap-1.5 mb-2">
                        <CalendarPlus className="w-3.5 h-3.5" />
                        Optional Visit-Again Reminder (.ics)
                      </p>
                      <p className="text-xs text-muted-grey mb-3">
                        Download a manual calendar reminder for your next grooming upkeep:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {[2, 3, 4, 6].map((wk) => (
                          <button
                            key={wk}
                            type="button"
                            onClick={() => handleDownloadReminder(wk)}
                            className="h-9 px-3.5 border border-border-light bg-warm-white hover:border-dark-gold text-xs text-luxury-black transition-colors cursor-pointer"
                          >
                            In {wk} weeks
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {errorMsg && (
                      <div
                        role="alert"
                        className="p-3 bg-[#f7ece8] border border-[#b45a46]/50 text-[#7d2e1e] text-xs flex items-center gap-2"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    {/* Step 0: Services */}
                    {bookingStep === 0 && (
                      <div className="space-y-4">
                        <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-border-light">
                          {SERVICE_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setServiceTab(cat.id)}
                              className={cn(
                                "px-3 py-2 text-[11px] uppercase tracking-[0.14em] whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-[1px]",
                                serviceTab === cat.id
                                  ? "border-gold text-luxury-black font-semibold"
                                  : "border-transparent text-muted-grey hover:text-luxury-black"
                              )}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                        <div className="divide-y divide-border-light">
                          {categoryServices.map((svc) => {
                            const selected = selectedServiceIds.includes(svc.id);
                            return (
                              <button
                                key={svc.id}
                                type="button"
                                onClick={() => toggleService(svc.id)}
                                className={cn(
                                  "w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer",
                                  selected ? "bg-soft-beige/70" : "hover:bg-warm-white"
                                )}
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-luxury-black">{svc.name}</p>
                                  <p className="text-xs text-muted-grey truncate">
                                    {svc.shortDescription}
                                  </p>
                                  <p className="text-[11px] text-dark-gold mt-0.5 inline-flex items-center gap-1">
                                    <Clock className="w-3 h-3" /> {svc.durationMinutes} min
                                  </p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                  <span className="text-sm font-medium text-luxury-black">
                                    {formatINR(svc.price, svc.priceType)}
                                  </span>
                                  <span
                                    className={cn(
                                      "w-7 h-7 rounded-full border flex items-center justify-center transition-colors",
                                      selected
                                        ? "bg-luxury-black border-luxury-black text-gold"
                                        : "border-border-light text-luxury-black"
                                    )}
                                  >
                                    {selected ? (
                                      <Check className="w-3.5 h-3.5" />
                                    ) : (
                                      <Plus className="w-3.5 h-3.5" />
                                    )}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 1: Stylist */}
                    {bookingStep === 1 && (
                      <div className="space-y-4">
                        <p className="text-sm text-muted-grey">
                          Choose a stylist or let us assign the first available expert.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setSelectedStylistId(null)}
                            className={cn(
                              "p-4 border text-left transition-colors cursor-pointer",
                              !selectedStylistId
                                ? "border-luxury-black bg-soft-beige/80"
                                : "border-border-light bg-warm-white hover:border-gold"
                            )}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-serif text-xl text-luxury-black">
                                Any Available
                              </span>
                              {!selectedStylistId && <Check className="w-4 h-4 text-dark-gold" />}
                            </div>
                            <p className="text-xs text-muted-grey">
                              Earliest available appointment slot.
                            </p>
                          </button>

                          {stylists.map((stylist) => {
                            const active = selectedStylistId === stylist.id;
                            return (
                              <button
                                key={stylist.id}
                                type="button"
                                onClick={() => setSelectedStylistId(stylist.id)}
                                className={cn(
                                  "p-4 border text-left transition-colors cursor-pointer",
                                  active
                                    ? "border-luxury-black bg-soft-beige/80"
                                    : "border-border-light bg-warm-white hover:border-gold"
                                )}
                              >
                                <div className="flex items-center justify-between mb-0.5">
                                  <span className="font-serif text-xl text-luxury-black">
                                    {stylist.name}
                                  </span>
                                  {active && <Check className="w-4 h-4 text-dark-gold" />}
                                </div>
                                <p className="text-xs text-dark-gold">{stylist.role}</p>
                                <p className="text-[11px] text-muted-grey mt-1">
                                  {stylist.specialities.slice(0, 2).join(" · ")}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Step 2: Date & Time */}
                    {bookingStep === 2 && (
                      <div className="space-y-5">
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <p className="text-xs uppercase tracking-[0.18em] text-dark-gold font-medium">
                              Select Preferred Date
                            </p>
                            <span className="text-[11px] text-muted-grey">
                              Timezone: IST (Asia/Kolkata)
                            </span>
                          </div>
                          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                            {upcomingDays.slice(0, 14).map((d) => {
                              const active = selectedDate === d.dateStr;
                              return (
                                <button
                                  key={d.dateStr}
                                  type="button"
                                  disabled={d.closed}
                                  onClick={() => setSelectedDate(d.dateStr)}
                                  className={cn(
                                    "py-2.5 px-1 border text-center transition-colors",
                                    d.closed
                                      ? "opacity-40 cursor-not-allowed border-border-light bg-soft-beige/40"
                                      : active
                                      ? "border-luxury-black bg-luxury-black text-warm-white cursor-pointer"
                                      : "border-border-light bg-warm-white hover:border-gold cursor-pointer"
                                  )}
                                >
                                  <span className="block text-[10px] uppercase tracking-wider opacity-75">
                                    {d.dayShort}
                                  </span>
                                  <span className="block font-serif text-xl leading-tight my-0.5">
                                    {d.dateNum}
                                  </span>
                                  <span className="block text-[9.5px] uppercase opacity-75">
                                    {d.monthShort}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2.5 gap-2">
                            <p className="text-xs uppercase tracking-[0.18em] text-dark-gold font-medium">
                              Available Times
                            </p>
                            <span className="text-[11px] text-muted-grey inline-flex items-center gap-1.5">
                              {availabilityLoading ? (
                                <>
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  Checking live availability…
                                </>
                              ) : availabilityError ? (
                                <button
                                  type="button"
                                  onClick={refreshAvailability}
                                  className="text-dark-gold underline underline-offset-2 cursor-pointer"
                                >
                                  Retry live check
                                </button>
                              ) : (
                                `${availableSlotCount} open ${
                                  availableSlotCount === 1 ? "slot" : "slots"
                                }`
                              )}
                            </span>
                          </div>

                          {availabilityError && (
                            <div className="mb-3 p-2.5 bg-[#f7ece8] border border-[#b45a46]/40 text-[#7d2e1e] text-xs">
                              {availabilityError}
                            </div>
                          )}

                          {timeSlots.length === 0 ? (
                            <p className="text-sm text-muted-grey p-4 bg-warm-white border border-border-light">
                              The salon is closed on this date. Please select another day.
                            </p>
                          ) : !availabilityLoading && availableSlotCount === 0 ? (
                            <p className="text-sm text-muted-grey p-4 bg-warm-white border border-border-light">
                              No open slots remain for this selection. Try another date or choose
                              &ldquo;Any Available&rdquo; stylist.
                            </p>
                          ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                              {timeSlots.map((slot) => {
                                const active = selectedTime === slot.value;
                                return (
                                  <button
                                    key={slot.value}
                                    type="button"
                                    disabled={slot.disabled || availabilityLoading}
                                    title={slot.reason}
                                    onClick={() => setSelectedTime(slot.value)}
                                    className={cn(
                                      "h-10 border text-xs transition-colors",
                                      slot.disabled || availabilityLoading
                                        ? "opacity-35 cursor-not-allowed line-through border-border-light"
                                        : active
                                        ? "border-luxury-black bg-luxury-black text-gold font-medium cursor-pointer"
                                        : "border-border-light bg-warm-white hover:border-gold cursor-pointer"
                                    )}
                                  >
                                    {slot.label}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Step 3: Details */}
                    {bookingStep === 3 && (
                      <div className="space-y-4">
                        <p className="text-xs text-muted-grey">
                          Your details are sent directly to our secure server to reserve your
                          requested slot and are never saved in browser storage.
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="block space-y-1.5">
                            <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
                              Full Name *
                            </span>
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Rohan Sharma"
                              className="w-full h-11 px-3.5 bg-warm-white border border-border-light focus:border-luxury-black text-sm outline-none"
                            />
                          </label>
                          <label className="block space-y-1.5">
                            <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
                              Indian Mobile Number *
                            </span>
                            <input
                              type="tel"
                              value={phoneInput}
                              onChange={(e) => setPhoneInput(e.target.value)}
                              placeholder="+91 98765 43210"
                              className="w-full h-11 px-3.5 bg-warm-white border border-border-light focus:border-luxury-black text-sm outline-none"
                            />
                          </label>
                        </div>

                        <label className="block space-y-1.5">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
                            Occasion (Optional)
                          </span>
                          <select
                            value={occasion}
                            onChange={(e) => setOccasion(e.target.value)}
                            className="w-full h-11 px-3.5 bg-warm-white border border-border-light focus:border-luxury-black text-sm outline-none"
                          >
                            <option value="">Regular grooming visit</option>
                            <option value="Wedding / Ceremony">Wedding / Ceremony</option>
                            <option value="Interview / Corporate Event">
                              Interview / Corporate Event
                            </option>
                            <option value="Festival / Celebration">Festival / Celebration</option>
                            <option value="Party / Dinner">Party / Dinner</option>
                          </select>
                        </label>

                        <label className="block space-y-1.5">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
                            Notes or Hair Reference (Optional)
                          </span>
                          <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={3}
                            placeholder="Share any preferred length, fade height, or sensitivity notes..."
                            className="w-full p-3.5 bg-warm-white border border-border-light focus:border-luxury-black text-sm outline-none resize-none"
                          />
                        </label>
                      </div>
                    )}

                    {/* Step 4: Review */}
                    {bookingStep === 4 && (
                      <div className="space-y-4">
                        <div className="p-4 sm:p-5 bg-warm-white border border-border-light space-y-3 text-sm">
                          <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                            <span className="text-muted-grey">Guest</span>
                            <span className="font-medium text-right">{name}</span>
                          </div>
                          <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                            <span className="text-muted-grey">Mobile</span>
                            <span className="font-medium text-right">
                              {normalizeIndianPhone(phoneInput).normalized || phoneInput}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                            <span className="text-muted-grey">Preferred Stylist</span>
                            <span className="font-medium text-right">
                              {selectedStylist?.name ?? "Any Available"}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                            <span className="text-muted-grey">Preferred Slot</span>
                            <span className="font-medium text-right">
                              {formatReadableDate(selectedDate)} · {selectedTimeLabel}
                            </span>
                          </div>
                          {occasion && (
                            <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                              <span className="text-muted-grey">Occasion</span>
                              <span className="font-medium text-right">{occasion}</span>
                            </div>
                          )}
                          {lookReference && (
                            <div className="flex justify-between gap-4 border-b border-border-light pb-2.5">
                              <span className="text-muted-grey">Look Reference</span>
                              <span className="font-medium text-dark-gold text-right">
                                {lookReference.name}
                              </span>
                            </div>
                          )}
                          {notes && (
                            <div className="pt-1">
                              <span className="text-muted-grey block mb-1">Notes</span>
                              <p className="text-xs leading-relaxed text-luxury-black">{notes}</p>
                            </div>
                          )}
                        </div>

                        <p className="text-xs text-muted-grey leading-relaxed">
                          Submitting saves your request as <strong>pending</strong> and holds the
                          slot against double bookings. Final pricing and duration are verified on
                          our server. Afterwards, you can optionally message the salon on WhatsApp.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Right Panel: Live Appointment Summary */}
              <div className="bg-soft-beige/55 border-t lg:border-t-0 lg:border-l border-border-light p-5 sm:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl text-luxury-black">Summary</h3>
                    <span className="text-[11px] uppercase tracking-[0.14em] text-dark-gold">
                      {summary.selectedServices.length} Selected
                    </span>
                  </div>

                  {summary.selectedServices.length === 0 ? (
                    <p className="text-xs text-muted-grey py-6 border-y border-border-light/80">
                      Select services from the menu to build your appointment estimate.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border-light border-y border-border-light">
                      {summary.selectedServices.map((svc) => (
                        <li key={svc.id} className="py-2.5 flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm text-luxury-black leading-snug">{svc.name}</p>
                            <p className="text-[11px] text-muted-grey">{svc.durationMinutes} min</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-sm font-medium">
                              {formatINR(svc.price, svc.priceType)}
                            </span>
                            {!savedReceipt && (
                              <button
                                type="button"
                                onClick={() => removeService(svc.id)}
                                aria-label={`Remove ${svc.name}`}
                                className="text-muted-grey hover:text-luxury-black p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Dynamic package saving suggestion */}
                  {summary.suggestedPackage && !savedReceipt && (
                    <div className="p-3.5 bg-forest text-warm-white text-xs space-y-2">
                      <p className="flex items-center gap-1.5 text-gold uppercase tracking-[0.14em] text-[10px] font-medium">
                        <Sparkles className="w-3.5 h-3.5" /> Better Value Available
                      </p>
                      <p className="leading-relaxed">
                        Save <strong>{formatINR(summary.suggestedPackage.savings)}</strong> by
                        switching to <strong>{summary.suggestedPackage.pkg.name}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          replaceServicesWithPackage(
                            summary.suggestedPackage!.pkg.id,
                            summary.suggestedPackage!.overlappingServiceIds
                          )
                        }
                        className="text-[11px] uppercase tracking-[0.14em] text-gold underline underline-offset-4 hover:text-warm-white cursor-pointer"
                      >
                        Switch to Package →
                      </button>
                    </div>
                  )}

                  {/* Overlap warning */}
                  {summary.overlapPairs.length > 0 && (
                    <div className="p-3 bg-[#f7ece8] border border-[#b45a46]/40 text-xs text-[#7d2e1e] space-y-1">
                      <p className="font-semibold">Included Service Overlap</p>
                      <p>
                        {summary.overlapPairs[0].duplicateItem.name} is already included inside{" "}
                        {summary.overlapPairs[0].packageItem.name}. Remove the duplicate to avoid
                        double counting.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-border-light">
                  <div className="flex justify-between text-xs text-muted-grey">
                    <span>Estimated Duration</span>
                    <span>
                      {formatDuration(
                        savedReceipt ? savedReceipt.durationMinutes : summary.totalDuration
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs uppercase tracking-[0.14em] text-luxury-black font-medium">
                      {(savedReceipt ? savedReceipt.hasVariablePricing : summary.hasVariablePricing)
                        ? "Estimated Min."
                        : "Estimated Total"}
                    </span>
                    <span className="font-serif text-3xl text-luxury-black">
                      {formatINR(
                        savedReceipt ? savedReceipt.estimatedTotalInr : summary.totalPrice,
                        (
                          savedReceipt
                            ? savedReceipt.hasVariablePricing
                            : summary.hasVariablePricing
                        )
                          ? "starting"
                          : "fixed"
                      )}
                    </span>
                  </div>
                  {(savedReceipt ? savedReceipt.hasVariablePricing : summary.hasVariablePricing) && (
                    <p className="text-[10.5px] text-muted-grey leading-snug">
                      {salonConfig.variablePriceNote}
                    </p>
                  )}
                  <p className="text-[10.5px] text-muted-grey leading-snug">
                    {salonConfig.taxNote}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            {!savedReceipt && (
              <div className="px-5 sm:px-7 py-4 border-t border-border-light bg-warm-white flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => (bookingStep > 0 ? setBookingStep(bookingStep - 1) : closeBooking())}
                  className="h-11 px-4 text-xs uppercase tracking-[0.14em] text-muted-grey hover:text-luxury-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{bookingStep === 0 ? "Close" : "Back"}</span>
                </button>

                {bookingStep < 4 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="btn-luxury btn-luxury-dark h-11 px-6 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 rounded-[2px] cursor-pointer"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitBooking}
                    className="btn-luxury btn-luxury-dark h-11 px-6 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 rounded-[2px] cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving Request…</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Confirm Booking Request</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
