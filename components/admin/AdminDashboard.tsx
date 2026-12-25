"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Ban,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  UserPlus,
  XCircle,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { services } from "@/data/services";
import { stylists } from "@/data/stylists";
import { formatDuration, formatINR, calculatePricingSummary } from "@/lib/pricing";
import type { AdminAppointmentView } from "@/lib/admin";
import { cn } from "@/lib/utils";

type Tab = "today" | "upcoming" | "walk_in" | "block";
type StatusFilter = "" | "pending" | "confirmed" | "completed" | "cancelled";

interface AdminSummary {
  todayTotal: number;
  todayPending: number;
  todayConfirmed: number;
  todayWalkIns: number;
  todayBlocks: number;
  upcomingPending: number;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-[#f6eedb] text-[#7a5a21] border-[#d8c18b]",
  confirmed: "bg-[#e3efe7] text-[#1e4d31] border-[#a5c9b1]",
  completed: "bg-soft-beige text-muted-grey border-border-light",
  cancelled: "bg-[#f7ece8] text-[#8a3221] border-[#dfb5aa]",
};

const SOURCE_BADGE: Record<string, string> = {
  online: "text-dark-gold border-gold/40 bg-ivory",
  walk_in: "text-luxury-black border-luxury-black/30 bg-soft-beige",
  block: "text-warm-white border-charcoal bg-charcoal",
};

const SOURCE_LABEL: Record<string, string> = {
  online: "Online",
  walk_in: "Walk-In",
  block: "Blocked",
};

export function AdminDashboard({
  ownerEmail,
  initialTodayIst,
}: {
  ownerEmail: string;
  initialTodayIst: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("today");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");
  const [items, setItems] = useState<AdminAppointmentView[]>([]);
  const [summary, setSummary] = useState<AdminSummary>({
    todayTotal: 0,
    todayPending: 0,
    todayConfirmed: 0,
    todayWalkIns: 0,
    todayBlocks: 0,
    upcomingPending: 0,
  });
  const [todayIst, setTodayIst] = useState(initialTodayIst);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
    whatsappUrl?: string | null;
  } | null>(null);

  // Walk-In Form State
  const [wiName, setWiName] = useState("");
  const [wiPhone, setWiPhone] = useState("");
  const [wiStylist, setWiStylist] = useState("any");
  const [wiDate, setWiDate] = useState(initialTodayIst);
  const [wiTime, setWiTime] = useState("11:00");
  const [wiServices, setWiServices] = useState<string[]>(["classic-haircut"]);
  const [wiNotes, setWiNotes] = useState("");
  const [wiSubmitting, setWiSubmitting] = useState(false);

  // Block Time Form State
  const [blStylist, setBlStylist] = useState("all");
  const [blDate, setBlDate] = useState(initialTodayIst);
  const [blStart, setBlStart] = useState("13:00");
  const [blEnd, setBlEnd] = useState("14:00");
  const [blReason, setBlReason] = useState("Lunch break");
  const [blSubmitting, setBlSubmitting] = useState(false);

  const wiPricing = useMemo(() => calculatePricingSummary(wiServices), [wiServices]);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const scope = tab === "today" ? "today" : "upcoming";
      const params = new URLSearchParams({ scope });
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/admin/appointments?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        router.replace("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load appointments.");
      setItems(data.items ?? []);
      if (data.summary) setSummary(data.summary);
      if (data.todayIst) setTodayIst(data.todayIst);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not load appointments.",
      });
    } finally {
      setLoading(false);
    }
  }, [tab, statusFilter, router]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = async (
    item: AdminAppointmentView,
    newStatus: "confirmed" | "cancelled" | "completed"
  ) => {
    setFeedback(null);
    setActionId(item.id);
    try {
      const res = await fetch(`/api/admin/appointments/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to update status.");

      const waUrl: string | null = data.confirmWhatsAppUrl ?? null;

      if (newStatus === "confirmed" && waUrl) {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }

      setFeedback({
        type: "success",
        text:
          newStatus === "confirmed"
            ? `Confirmed ${item.customerName} (${item.startLabel}).`
            : newStatus === "completed"
            ? `Marked ${item.customerName} as completed.`
            : `Cancelled ${item.customerName}'s slot.`,
        whatsappUrl: newStatus === "confirmed" ? waUrl : null,
      });

      await loadAppointments();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Update failed.",
      });
    } finally {
      setActionId(null);
    }
  };

  const handleCreateWalkIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setWiSubmitting(true);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "walk_in",
          customerName: wiName.trim(),
          phone: wiPhone.trim() || undefined,
          stylistId: wiStylist,
          serviceIds: wiServices,
          date: wiDate,
          startTime: wiTime,
          notes: wiNotes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not add walk-in.");

      setFeedback({
        type: "success",
        text: `Walk-in saved as confirmed for ${data.item?.stylistName ?? "stylist"} (${data.item?.startLabel}).`,
      });
      setWiName("");
      setWiPhone("");
      setWiNotes("");
      setTab(wiDate === todayIst ? "today" : "upcoming");
      await loadAppointments();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save walk-in.",
      });
    } finally {
      setWiSubmitting(false);
    }
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBlSubmitting(true);
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "block",
          stylistId: blStylist,
          date: blDate,
          startTime: blStart,
          endTime: blEnd,
          notes: blReason.trim() || "Blocked time",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not block time.");

      setFeedback({
        type: "success",
        text: data.message || "Time blocked as confirmed.",
      });
      setTab(blDate === todayIst ? "today" : "upcoming");
      await loadAppointments();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to block time.",
      });
    } finally {
      setBlSubmitting(false);
    }
  };

  const toggleWiService = (id: string) => {
    setWiServices((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-ivory paper-grain py-8 sm:py-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 space-y-7">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border-light pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold font-medium">
              Owner Admin · IST ({todayIst})
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-luxury-black leading-tight font-normal">
              Appointments &amp; <em className="italic text-gold">Schedule</em>
            </h1>
            <p className="text-xs text-muted-grey mt-1">Signed in as {ownerEmail}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeToggle showLabel />
            <button
              type="button"
              onClick={loadAppointments}
              className="h-10 px-4 border border-border-light bg-warm-white hover:border-luxury-black text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-10 px-4 border border-border-light bg-warm-white hover:border-luxury-black text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Today's Bookings", value: summary.todayTotal, accent: false },
            { label: "Pending Approval", value: summary.upcomingPending, accent: true },
            { label: "Confirmed Today", value: summary.todayConfirmed, accent: false },
            { label: "Walk-Ins / Blocks", value: `${summary.todayWalkIns} / ${summary.todayBlocks}`, accent: false },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className={cn(
                "p-4 sm:p-5 border",
                kpi.accent
                  ? "bg-forest text-warm-white border-gold/40"
                  : "bg-warm-white text-luxury-black border-border-light"
              )}
            >
              <p
                className={cn(
                  "text-[10.5px] uppercase tracking-[0.2em]",
                  kpi.accent ? "text-gold" : "text-dark-gold"
                )}
              >
                {kpi.label}
              </p>
              <p className="font-serif text-3xl sm:text-4xl mt-1 leading-none">{kpi.value}</p>
            </div>
          ))}
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={cn(
              "p-3.5 border text-xs flex flex-wrap items-center justify-between gap-3",
              feedback.type === "success"
                ? "bg-[#e3efe7] border-[#a5c9b1] text-[#1e4d31]"
                : "bg-[#f7ece8] border-[#dfb5aa] text-[#8a3221]"
            )}
          >
            <span className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              {feedback.text}
            </span>
            {feedback.whatsappUrl && (
              <a
                href={feedback.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 font-semibold inline-flex items-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Open WhatsApp Confirmation
              </a>
            )}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border-light pb-px">
          {(
            [
              { id: "today", label: "Today", icon: Calendar },
              { id: "upcoming", label: "Upcoming", icon: Clock },
              { id: "walk_in", label: "Add Walk-In", icon: UserPlus },
              { id: "block", label: "Block Time", icon: Ban },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setFeedback(null);
                }}
                className={cn(
                  "px-4 sm:px-5 py-3 text-[11.5px] uppercase tracking-[0.15em] whitespace-nowrap inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer",
                  active
                    ? "border-gold text-luxury-black font-semibold bg-warm-white"
                    : "border-transparent text-muted-grey hover:text-luxury-black"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* LIST TABS: Today / Upcoming */}
        {(tab === "today" || tab === "upcoming") && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "", label: "All Statuses" },
                  { id: "pending", label: "Pending" },
                  { id: "confirmed", label: "Confirmed" },
                  { id: "completed", label: "Completed" },
                  { id: "cancelled", label: "Cancelled" },
                ] as const
              ).map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={cn(
                    "h-8 px-3 border text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer",
                    statusFilter === f.id
                      ? "bg-luxury-black text-warm-white border-luxury-black"
                      : "bg-warm-white text-muted-grey border-border-light hover:border-gold"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="bg-warm-white border border-border-light p-12 text-center text-sm text-muted-grey flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-dark-gold" />
                Loading appointments…
              </div>
            ) : items.length === 0 ? (
              <div className="bg-warm-white border border-border-light p-12 text-center space-y-2">
                <p className="font-serif text-2xl text-luxury-black">No appointments found</p>
                <p className="text-xs text-muted-grey">
                  Try switching status filters or add a walk-in / blocked slot.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => {
                  const busy = actionId === item.id;
                  const isBlock = item.source === "block";
                  return (
                    <article
                      key={item.id}
                      className={cn(
                        "bg-warm-white border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4",
                        isBlock ? "border-charcoal/40 bg-soft-beige/40" : "border-border-light"
                      )}
                    >
                      <div className="space-y-2 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-2xl text-luxury-black leading-none">
                            {item.startLabel} – {item.endLabel}
                          </span>
                          <span className="text-xs text-muted-grey">· {item.dateLabel}</span>
                          <span
                            className={cn(
                              "text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border",
                              SOURCE_BADGE[item.source] ?? SOURCE_BADGE.online
                            )}
                          >
                            {SOURCE_LABEL[item.source] ?? item.source}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] uppercase tracking-[0.14em] px-2 py-0.5 border font-medium",
                              STATUS_BADGE[item.status] ?? STATUS_BADGE.pending
                            )}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                          <span className="font-medium text-luxury-black">
                            {item.customerName}
                          </span>
                          {item.phone && (
                            <a
                              href={`tel:${item.phone}`}
                              className="inline-flex items-center gap-1 text-xs text-dark-gold hover:text-luxury-black"
                            >
                              <Phone className="w-3 h-3" /> {item.phone}
                            </a>
                          )}
                          <span className="text-xs text-muted-grey">
                            Stylist: <strong className="text-luxury-black font-medium">{item.stylistName}</strong>
                          </span>
                          {!isBlock && (
                            <span className="text-xs text-muted-grey">
                              {formatDuration(item.durationMinutes)} ·{" "}
                              <strong className="text-luxury-black font-medium">
                                {formatINR(item.estimatedTotalInr)}
                              </strong>
                            </span>
                          )}
                        </div>

                        {item.serviceNames.length > 0 && (
                          <p className="text-xs text-muted-grey">
                            Services: {item.serviceNames.join(" · ")}
                          </p>
                        )}
                        {(item.occasion || item.notes) && !isBlock && (
                          <p className="text-xs text-muted-grey italic">
                            {[item.occasion, item.notes].filter(Boolean).join(" — ")}
                          </p>
                        )}
                      </div>

                      {/* Row actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {item.status === "pending" && !isBlock && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStatusChange(item, "confirmed")}
                            className="h-9 px-4 bg-forest text-warm-white border border-forest hover:bg-luxury-black text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            {busy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5 text-gold" />
                            )}
                            <span>Confirm</span>
                          </button>
                        )}

                        {item.status === "confirmed" && !isBlock && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStatusChange(item, "completed")}
                            className="h-9 px-4 bg-luxury-black text-warm-white hover:bg-dark-gold text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-gold" />
                            <span>Completed</span>
                          </button>
                        )}

                        {item.confirmWhatsAppUrl &&
                          (item.status === "confirmed" || item.status === "pending") && (
                            <a
                              href={item.confirmWhatsAppUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-9 px-3 border border-border-light bg-ivory hover:border-dark-gold text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 text-luxury-black"
                              title="Open WhatsApp message to customer"
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-forest" />
                              <span>WhatsApp</span>
                            </a>
                          )}

                        {item.status !== "cancelled" && item.status !== "completed" && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleStatusChange(item, "cancelled")}
                            className="h-9 px-3 border border-[#dfb5aa] text-[#8a3221] hover:bg-[#f7ece8] text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{isBlock ? "Unblock" : "Cancel"}</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ADD WALK-IN FORM */}
        {tab === "walk_in" && (
          <form
            onSubmit={handleCreateWalkIn}
            className="bg-warm-white border border-border-light p-6 sm:p-8 space-y-6 max-w-3xl"
          >
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-dark-gold">
                Source: walk_in · Saved as confirmed
              </p>
              <h2 className="font-serif text-3xl text-luxury-black mt-1">Add Walk-In Guest</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  Guest Name *
                </span>
                <input
                  type="text"
                  required
                  value={wiName}
                  onChange={(e) => setWiName(e.target.value)}
                  placeholder="e.g. Amit Patel"
                  className="w-full h-11 px-3.5 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  Mobile Number (Optional)
                </span>
                <input
                  type="tel"
                  value={wiPhone}
                  onChange={(e) => setWiPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full h-11 px-3.5 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Date</span>
                <input
                  type="date"
                  required
                  value={wiDate}
                  onChange={(e) => setWiDate(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  Start Time (IST)
                </span>
                <input
                  type="time"
                  required
                  value={wiTime}
                  onChange={(e) => setWiTime(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Stylist</span>
                <select
                  value={wiStylist}
                  onChange={(e) => setWiStylist(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                >
                  <option value="any">Any Available</option>
                  {stylists.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  Services ({wiServices.length} selected)
                </span>
                <span className="text-xs text-dark-gold">
                  {formatDuration(wiPricing.totalDuration)} · {formatINR(wiPricing.totalPrice)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {services.map((svc) => {
                  const selected = wiServices.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleWiService(svc.id)}
                      className={cn(
                        "p-2.5 border text-left text-xs flex items-center justify-between gap-2 cursor-pointer",
                        selected
                          ? "border-luxury-black bg-luxury-black text-warm-white"
                          : "border-border-light bg-ivory hover:border-gold text-luxury-black"
                      )}
                    >
                      <span className="truncate">{svc.name}</span>
                      <span className={selected ? "text-gold shrink-0" : "text-muted-grey shrink-0"}>
                        {formatINR(svc.price, svc.priceType)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                Notes (Optional)
              </span>
              <input
                type="text"
                value={wiNotes}
                onChange={(e) => setWiNotes(e.target.value)}
                placeholder="Any preference or remark..."
                className="w-full h-11 px-3.5 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
              />
            </label>

            <button
              type="submit"
              disabled={wiSubmitting || wiServices.length === 0}
              className="btn-luxury btn-luxury-dark h-11 px-7 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 rounded-[2px] cursor-pointer disabled:opacity-50"
            >
              {wiSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save Walk-In as Confirmed</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* BLOCK TIME FORM */}
        {tab === "block" && (
          <form
            onSubmit={handleCreateBlock}
            className="bg-warm-white border border-border-light p-6 sm:p-8 space-y-6 max-w-2xl"
          >
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.22em] text-dark-gold">
                Source: block · Saved as confirmed
              </p>
              <h2 className="font-serif text-3xl text-luxury-black mt-1">Block Calendar Time</h2>
              <p className="text-xs text-muted-grey mt-1">
                Prevents online bookings during breaks, maintenance, training, or staff leave.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Stylist</span>
                <select
                  value={blStylist}
                  onChange={(e) => setBlStylist(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                >
                  <option value="all">All Stylists</option>
                  {stylists.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Date</span>
                <input
                  type="date"
                  required
                  value={blDate}
                  onChange={(e) => setBlDate(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  Start Time (IST)
                </span>
                <input
                  type="time"
                  required
                  value={blStart}
                  onChange={(e) => setBlStart(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.14em] font-medium">
                  End Time (IST)
                </span>
                <input
                  type="time"
                  required
                  value={blEnd}
                  onChange={(e) => setBlEnd(e.target.value)}
                  className="w-full h-11 px-3 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[11px] uppercase tracking-[0.14em] font-medium">Reason</span>
              <input
                type="text"
                value={blReason}
                onChange={(e) => setBlReason(e.target.value)}
                placeholder="e.g. Lunch break, Staff meeting, Cleaning"
                className="w-full h-11 px-3.5 bg-ivory border border-border-light text-sm outline-none focus:border-luxury-black"
              />
            </label>

            <button
              type="submit"
              disabled={blSubmitting}
              className="btn-luxury btn-luxury-dark h-11 px-7 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center gap-2 rounded-[2px] cursor-pointer disabled:opacity-50"
            >
              {blSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Blocking…</span>
                </>
              ) : (
                <>
                  <Ban className="w-4 h-4" />
                  <span>Block This Time</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
