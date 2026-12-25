import "server-only";
import { salonConfig } from "@/data/salon";
import {
  getHoursForDate,
  getKolkataNow,
  minutesToDisplayTime,
  timeStringToMinutes,
} from "@/lib/booking";

export const IST_OFFSET = "+05:30";
export const BLOCKING_STATUSES = ["pending", "confirmed"] as const;
export const SAME_DAY_BUFFER_MINUTES = 15;

export function isValidDateStr(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function isValidTimeStr(timeStr: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return false;
  const [h, m] = timeStr.split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

/**
 * Converts an IST date + time (or minutes from midnight) into an exact ISO timestamptz string.
 * India (Asia/Kolkata) observes a fixed UTC+05:30 offset with no DST.
 */
export function istMinutesToIso(dateStr: string, minutesFromMidnight: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const baseUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) + (minutesFromMidnight - 330) * 60_000;
  return new Date(baseUtcMs).toISOString();
}

export function getIstDayBoundsMs(dateStr: string): {
  dayStartIso: string;
  dayEndIso: string;
} {
  return {
    dayStartIso: `${dateStr}T00:00:00${IST_OFFSET}`,
    dayEndIso: `${dateStr}T23:59:59.999${IST_OFFSET}`,
  };
}

export interface BusyInterval {
  stylist_id: string;
  startMs: number;
  endMs: number;
}

export function hasOverlap(
  slotStartMs: number,
  slotEndMs: number,
  busy: BusyInterval[],
  stylistId: string
): boolean {
  for (const row of busy) {
    if (row.stylist_id !== stylistId) continue;
    if (slotStartMs < row.endMs && slotEndMs > row.startMs) {
      return true;
    }
  }
  return false;
}

export interface FreeSlot {
  value: string; // "HH:mm"
  label: string; // "10:00 AM"
}

export function computeFreeSlotsForDate(options: {
  dateStr: string;
  durationMinutes: number;
  candidateStylistIds: string[];
  busyIntervals: BusyInterval[];
}): { closed: boolean; reason?: string; slots: FreeSlot[] } {
  const { dateStr, durationMinutes, candidateStylistIds, busyIntervals } = options;
  const now = getKolkataNow();

  if (dateStr < now.dateStr) {
    return { closed: true, reason: "Past date", slots: [] };
  }

  const hours = getHoursForDate(dateStr);
  if (hours.closed) {
    return {
      closed: true,
      reason: hours.label ?? (hours.isHoliday ? "Salon holiday" : "Closed"),
      slots: [],
    };
  }

  const openMin = timeStringToMinutes(hours.open);
  const closeMin = timeStringToMinutes(hours.close);
  const interval = salonConfig.bookingIntervalMinutes || 30;
  const effectiveDuration = Math.max(durationMinutes, 15);
  const isToday = dateStr === now.dateStr;

  const [y, m, d] = dateStr.split("-").map(Number);
  const dayMidnightUtcMs = Date.UTC(y, m - 1, d, 0, 0, 0) - 330 * 60_000;

  const freeSlots: FreeSlot[] = [];

  for (let min = openMin; min + effectiveDuration <= closeMin; min += interval) {
    if (isToday && min <= now.minutesSinceMidnight + SAME_DAY_BUFFER_MINUTES) {
      continue;
    }

    const slotStartMs = dayMidnightUtcMs + min * 60_000;
    const slotEndMs = slotStartMs + effectiveDuration * 60_000;

    // Free if at least one candidate stylist has no overlapping blocking appointment
    const hasFreeStylist = candidateStylistIds.some(
      (id) => !hasOverlap(slotStartMs, slotEndMs, busyIntervals, id)
    );

    if (hasFreeStylist) {
      const h = Math.floor(min / 60);
      const mm = min % 60;
      freeSlots.push({
        value: `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
        label: minutesToDisplayTime(min),
      });
    }
  }

  return { closed: false, slots: freeSlots };
}
