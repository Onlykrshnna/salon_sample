"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useBooking } from "@/components/booking/BookingContext";
import { formatDuration, formatINR } from "@/lib/pricing";
import { cn } from "@/lib/utils";

interface LiveBookingStatus {
  id: string;
  status: string;
  dateIst: string;
  dateLabel: string;
  startLabel: string;
  endLabel: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  stylistName: string;
  serviceIds: string[];
  services: { id: string; name: string; durationMinutes: number }[];
  estimatedTotalInr: number;
  hasVariablePricing: boolean;
}

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function normalizeStatusMeta(rawStatus: string): {
  label: string;
  badgeClass: string;
  key: "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
} {
  const s = rawStatus.trim().toLowerCase().replace("-", "_");
  switch (s) {
    case "confirmed":
      return {
        key: "confirmed",
        label: "Confirmed",
        badgeClass: "bg-[#e3efe7] text-[#1e4d31] border-[#a5c9b1]",
      };
    case "cancelled":
    case "canceled":
      return {
        key: "cancelled",
        label: "Cancelled",
        badgeClass: "bg-[#f7ece8] text-[#8a3221] border-[#dfb5aa]",
      };
    case "completed":
      return {
        key: "completed",
        label: "Completed",
        badgeClass: "bg-soft-beige text-muted-grey border-border-light",
      };
    case "no_show":
      return {
        key: "no_show",
        label: "No-show",
        badgeClass: "bg-[#f7ece8] text-[#8a3221] border-[#dfb5aa]",
      };
    case "pending":
    default:
      return {
        key: "pending",
        label: "Pending",
        badgeClass: "bg-[#f6eedb] text-[#7a5a21] border-[#d8c18b]",
      };
  }
}

export function MyBookingsModal() {
  const {
    myBookingsOpen,
    closeMyBookings,
    savedBookingIds,
    removeSavedBookingId,
    openBooking,
  } = useBooking();

  const [bookings, setBookings] = useState<LiveBookingStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prunedCount, setPrunedCount] = useState(0);

  const loadBookings = useCallback(async () => {
    if (savedBookingIds.length === 0) {
      setBookings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    let pruned = 0;

    try {
      const results = await Promise.all(
        savedBookingIds.map(async (id) => {
          const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
            cache: "no-store",
          });
          if (res.status === 404 || res.status === 400) {
            return { id, remove: true as const };
          }
          if (!res.ok) {
            const errBody = await res.json().catch(() => ({}));
            return {
              id,
              error: (errBody?.error as string) || "Could not refresh booking status.",
            };
          }
          const data = (await res.json()) as LiveBookingStatus;
          // Auto-remove bookings more than 1 day past their end time
          const endMs = Date.parse(data.endsAt);
          if (Number.isFinite(endMs) && Date.now() - endMs > ONE_DAY_MS) {
            return { id, remove: true as const };
          }
          return { id, data };
        })
      );

      const loaded: LiveBookingStatus[] = [];
      let hadError = false;
      for (const r of results) {
        if ("remove" in r && r.remove) {
          removeSavedBookingId(r.id);
          pruned += 1;
        } else if ("data" in r && r.data) {
          loaded.push(r.data);
        } else if ("error" in r) {
          hadError = true;
          setError(r.error ?? "Unable to load one or more bookings.");
        }
      }

      if (!hadError) setError(null);
      loaded.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
      setBookings(loaded);
      setPrunedCount(pruned);
    } catch {
      setError("Network error while checking booking status. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [savedBookingIds, removeSavedBookingId]);

  useEffect(() => {
    if (!myBookingsOpen) return;
    loadBookings();
  }, [myBookingsOpen, loadBookings]);

  useEffect(() => {
    if (!myBookingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMyBookings();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [myBookingsOpen, closeMyBookings]);

  return (
    <AnimatePresence>
      {myBookingsOpen && (
        <div
          className="fixed inset-0 z-[115] flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="My Bookings"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeMyBookings}
            className="fixed inset-0 bg-luxury-black/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[560px] max-h-[88dvh] bg-ivory border border-border-light rounded-t-[14px] sm:rounded-[10px] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 bg-warm-white border-b border-border-light flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-dark-gold">
                  Live Status Check
                </p>
                <h2 className="font-serif text-2xl sm:text-[26px] text-luxury-black leading-tight">
                  My {savedBookingIds.length > 1 ? "Bookings" : "Booking"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadBookings}
                  disabled={loading}
                  aria-label="Refresh booking status"
                  className="w-9 h-9 border border-border-light flex items-center justify-center hover:border-gold transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                </button>
                <button
                  type="button"
                  onClick={closeMyBookings}
                  aria-label="Close my bookings"
                  className="w-9 h-9 border border-border-light flex items-center justify-center hover:border-luxury-black transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <p className="text-[11.5px] text-muted-grey leading-relaxed">
                Only anonymous booking IDs are remembered on this device — never your name, phone
                number, or notes.
              </p>

              {error && (
                <div
                  role="alert"
                  className="p-3 bg-[#f7ece8] border border-[#dfb5aa] text-[#8a3221] text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {prunedCount > 0 && !loading && (
                <p className="text-[11px] text-muted-grey">
                  Removed {prunedCount} past or unavailable booking{" "}
                  {prunedCount === 1 ? "reference" : "references"}.
                </p>
              )}

              {loading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-grey">
                  <Loader2 className="w-4 h-4 animate-spin text-dark-gold" />
                  Checking live booking status…
                </div>
              ) : bookings.length === 0 ? (
                <div className="py-10 text-center space-y-3 border border-border-light bg-warm-white p-6">
                  <p className="font-serif text-2xl text-luxury-black">No active bookings found</p>
                  <p className="text-xs text-muted-grey">
                    Ready to schedule your next grooming visit?
                  </p>
                  <button
                    type="button"
                    onClick={() => openBooking({ step: 0 })}
                    className="btn-luxury btn-luxury-dark h-10 px-6 text-[11px] uppercase tracking-[0.16em] inline-flex items-center gap-2 rounded-[2px] cursor-pointer mt-1"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((b) => {
                    const meta = normalizeStatusMeta(b.status);
                    return (
                      <article
                        key={b.id}
                        className="bg-warm-white border border-border-light p-4 sm:p-5 space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.16em] font-semibold px-2.5 py-1 border",
                                meta.badgeClass
                              )}
                            >
                              {meta.key === "confirmed" && <CheckCircle2 className="w-3 h-3" />}
                              {meta.key === "cancelled" && <XCircle className="w-3 h-3" />}
                              {meta.key === "no_show" && <AlertCircle className="w-3 h-3" />}
                              {meta.key === "pending" && <Clock className="w-3 h-3" />}
                              <span>{meta.label}</span>
                            </span>
                            <p className="text-[10.5px] uppercase tracking-[0.18em] text-muted-grey pt-1">
                              Ref #{b.id.slice(0, 8).toUpperCase()}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeSavedBookingId(b.id)}
                            aria-label="Remove booking from this device"
                            title="Remove from this device"
                            className="text-muted-grey hover:text-luxury-black p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-2 border-y border-border-light py-3 text-sm">
                          <div className="flex items-center gap-2 text-luxury-black font-medium">
                            <Calendar className="w-4 h-4 text-dark-gold shrink-0" />
                            <span>
                              {b.dateLabel} · {b.startLabel} – {b.endLabel} IST
                            </span>
                          </div>
                          <div className="flex justify-between gap-3 text-xs text-muted-grey">
                            <span>Stylist</span>
                            <span className="text-luxury-black font-medium">{b.stylistName}</span>
                          </div>
                          <div className="flex justify-between gap-3 text-xs text-muted-grey">
                            <span>Services</span>
                            <span className="text-luxury-black text-right">
                              {b.services.map((s) => s.name).join(", ") || "Salon service"}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3 text-xs text-muted-grey">
                            <span>Duration</span>
                            <span className="text-luxury-black">
                              {formatDuration(b.durationMinutes)}
                            </span>
                          </div>
                          <div className="flex justify-between items-baseline pt-1">
                            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-grey">
                              Estimated Total
                            </span>
                            <span className="font-serif text-2xl text-luxury-black">
                              {formatINR(
                                b.estimatedTotalInr,
                                b.hasVariablePricing ? "starting" : "fixed"
                              )}
                            </span>
                          </div>
                        </div>

                        {meta.key === "cancelled" && (
                          <button
                            type="button"
                            onClick={() =>
                              openBooking({
                                serviceIds: b.serviceIds,
                                step: 2,
                              })
                            }
                            className="btn-luxury btn-luxury-dark w-full h-10 text-[11px] uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer"
                          >
                            <span>Book Another Time</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
