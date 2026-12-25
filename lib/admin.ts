import { stylists } from "@/data/stylists";
import { getServiceById } from "@/data/services";
import { salonConfig } from "@/data/salon";
import { formatDuration, formatINR } from "@/lib/pricing";

export interface RawAppointmentRow {
  id: string;
  source: string;
  status: string;
  stylist_id: string;
  starts_at: string;
  ends_at: string;
  customer_name: string | null;
  phone: string | null;
  service_ids: string[] | null;
  estimated_total_inr: number;
  occasion: string | null;
  notes: string | null;
  created_at: string;
}

export interface AdminAppointmentView {
  id: string;
  source: "online" | "walk_in" | "block" | string;
  status: "pending" | "confirmed" | "completed" | "cancelled" | string;
  stylistId: string;
  stylistName: string;
  startsAt: string;
  endsAt: string;
  dateIst: string; // YYYY-MM-DD
  dateLabel: string; // e.g. "Thu, 25 Dec"
  startLabel: string; // e.g. "10:00 AM"
  endLabel: string; // e.g. "10:45 AM"
  durationMinutes: number;
  customerName: string;
  phone: string;
  serviceIds: string[];
  serviceNames: string[];
  estimatedTotalInr: number;
  occasion: string | null;
  notes: string | null;
  createdAt: string;
  confirmWhatsAppUrl: string | null;
}

const dateKeyFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: salonConfig.timezone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dateLabelFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: salonConfig.timezone,
  weekday: "short",
  day: "numeric",
  month: "short",
});

const timeLabelFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: salonConfig.timezone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function buildCustomerConfirmWhatsAppUrl(options: {
  phone: string | null;
  customerName: string;
  dateLabel: string;
  startLabel: string;
  stylistName: string;
  serviceNames: string[];
  estimatedTotalInr: number;
  durationMinutes: number;
}): string | null {
  if (!options.phone) return null;
  const rawDigits = options.phone.replace(/\D/g, "");
  const waDigits =
    rawDigits.length === 10
      ? `91${rawDigits}`
      : rawDigits.length >= 11
      ? rawDigits
      : "";
  if (!waDigits) return null;

  const lines = [
    `Hello ${options.customerName || "there"}!`,
    "",
    `Your appointment at ${salonConfig.name} — ${salonConfig.subtitle} is CONFIRMED.`,
    "",
    `Date: ${options.dateLabel}`,
    `Time: ${options.startLabel} IST`,
    `Stylist: ${options.stylistName}`,
    options.serviceNames.length > 0 ? `Services: ${options.serviceNames.join(", ")}` : "",
    `Estimated Duration: ${formatDuration(options.durationMinutes)}`,
    options.estimatedTotalInr > 0
      ? `Estimated Total: ${formatINR(options.estimatedTotalInr)}`
      : "",
    "",
    salonConfig.address
      ? `Location: ${salonConfig.address}, ${salonConfig.city}`
      : `Location: ${salonConfig.locality}, ${salonConfig.city}`,
    "",
    "We look forward to welcoming you!",
  ].filter((l) => l !== undefined && l !== "");

  return `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function mapAppointmentToAdminView(row: RawAppointmentRow): AdminAppointmentView {
  const startDate = new Date(row.starts_at);
  const endDate = new Date(row.ends_at);
  const durationMinutes = Math.max(
    1,
    Math.round((endDate.getTime() - startDate.getTime()) / 60_000)
  );
  const stylist = stylists.find((s) => s.id === row.stylist_id);
  const serviceIds = Array.isArray(row.service_ids) ? row.service_ids : [];
  const serviceNames = serviceIds.map((id) => getServiceById(id)?.name ?? id);

  const dateIst = dateKeyFmt.format(startDate);
  const dateLabel = dateLabelFmt.format(startDate);
  const startLabel = timeLabelFmt.format(startDate);
  const endLabel = timeLabelFmt.format(endDate);
  const stylistName = stylist?.name ?? row.stylist_id;
  const customerName =
    row.customer_name?.trim() || (row.source === "block" ? "Blocked Time" : "Guest");

  const confirmWhatsAppUrl =
    row.source === "block"
      ? null
      : buildCustomerConfirmWhatsAppUrl({
          phone: row.phone,
          customerName,
          dateLabel,
          startLabel,
          stylistName,
          serviceNames,
          estimatedTotalInr: row.estimated_total_inr ?? 0,
          durationMinutes,
        });

  return {
    id: row.id,
    source: row.source,
    status: row.status,
    stylistId: row.stylist_id,
    stylistName,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    dateIst,
    dateLabel,
    startLabel,
    endLabel,
    durationMinutes,
    customerName,
    phone: row.phone ?? "",
    serviceIds,
    serviceNames,
    estimatedTotalInr: row.estimated_total_inr ?? 0,
    occasion: row.occasion,
    notes: row.notes,
    createdAt: row.created_at,
    confirmWhatsAppUrl,
  };
}
