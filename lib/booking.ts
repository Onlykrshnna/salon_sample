import { salonConfig, type OpeningHoursDay } from "@/data/salon";

const WEEKDAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

/**
 * Returns current date & time parts in Asia/Kolkata timezone (IST).
 */
export function getKolkataNow(): {
  dateStr: string; // YYYY-MM-DD
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  minutesSinceMidnight: number;
  weekdayIndex: number; // 0 = Sun
} {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: salonConfig.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    weekday: "short",
  });
  const parts = fmt.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const year = Number(get("year"));
  const month = Number(get("month"));
  const day = Number(get("day"));
  let hour = Number(get("hour"));
  if (hour === 24) hour = 0;
  const minute = Number(get("minute"));
  const wkShort = get("weekday");
  const wkMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    dateStr: `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`,
    year,
    month,
    day,
    minutesSinceMidnight: hour * 60 + minute,
    weekdayIndex: wkMap[wkShort] ?? 0,
  };
}

export function timeStringToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function minutesToDisplayTime(totalMinutes: number): string {
  const h24 = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function getHoursForDate(dateStr: string): (OpeningHoursDay & { isHoliday?: boolean; label?: string }) {
  if (salonConfig.holidays.includes(dateStr)) {
    return { open: "00:00", close: "00:00", closed: true, isHoliday: true, label: "Holiday" };
  }
  const special = salonConfig.specialHours.find((s) => s.date === dateStr);
  if (special) {
    if (special.closed) {
      return { open: "00:00", close: "00:00", closed: true, label: special.label ?? "Closed" };
    }
    if (special.open && special.close) {
      return { open: special.open, close: special.close, closed: false, label: special.label };
    }
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const key = WEEKDAY_KEYS[dt.getUTCDay()];
  return salonConfig.openingHours[key];
}

export interface LiveOpenStatus {
  isOpen: boolean;
  label: string;
  detail: string;
}

export function getLiveSalonStatus(): LiveOpenStatus {
  const now = getKolkataNow();
  const today = getHoursForDate(now.dateStr);
  if (today.closed) {
    return {
      isOpen: false,
      label: "Closed Today",
      detail: today.label ? today.label : "Check schedule for next opening",
    };
  }
  const openMin = timeStringToMinutes(today.open);
  const closeMin = timeStringToMinutes(today.close);

  if (now.minutesSinceMidnight >= openMin && now.minutesSinceMidnight < closeMin) {
    return {
      isOpen: true,
      label: "Open Now",
      detail: `Closes at ${minutesToDisplayTime(closeMin)} IST`,
    };
  }
  if (now.minutesSinceMidnight < openMin) {
    return {
      isOpen: false,
      label: "Closed",
      detail: `Opens today at ${minutesToDisplayTime(openMin)} IST`,
    };
  }
  return {
    isOpen: false,
    label: "Closed",
    detail: `Opens tomorrow · ${minutesToDisplayTime(openMin)} IST`,
  };
}

export interface TimeSlot {
  value: string; // "HH:mm"
  label: string; // "10:00 AM"
  disabled: boolean;
  reason?: string;
}

export function generatePreferredTimeSlots(dateStr: string, durationMinutes: number): TimeSlot[] {
  const now = getKolkataNow();
  const hours = getHoursForDate(dateStr);
  if (hours.closed) return [];

  const openMin = timeStringToMinutes(hours.open);
  const closeMin = timeStringToMinutes(hours.close);
  const interval = salonConfig.bookingIntervalMinutes || 30;
  const effectiveDuration = Math.max(durationMinutes || 30, 15);
  const isToday = dateStr === now.dateStr;
  const isPastDate = dateStr < now.dateStr;

  const slots: TimeSlot[] = [];
  for (let min = openMin; min < closeMin; min += interval) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const label = minutesToDisplayTime(min);

    let disabled = false;
    let reason: string | undefined;

    if (isPastDate) {
      disabled = true;
      reason = "Past date";
    } else if (isToday && min <= now.minutesSinceMidnight + 15) {
      disabled = true;
      reason = "Time passed";
    } else if (min + effectiveDuration > closeMin) {
      disabled = true;
      reason = "Exceeds closing time";
    }

    slots.push({ value, label, disabled, reason });
  }
  return slots;
}

export function normalizeIndianPhone(input: string): { valid: boolean; normalized: string; error?: string } {
  const cleaned = input.replace(/[\s\-()]/g, "");
  let digits = cleaned;
  if (digits.startsWith("+91")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      normalized: "",
      error: "Please enter a valid 10-digit Indian mobile number (with optional +91).",
    };
  }
  return {
    valid: true,
    normalized: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
  };
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

export function downloadGroomingReminderICS(options: {
  title: string;
  description: string;
  targetDate: Date;
  durationMinutes?: number;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const start = new Date(options.targetDate);
  start.setHours(11, 0, 0, 0);
  const end = new Date(start.getTime() + (options.durationMinutes ?? 60) * 60000);

  const fmtLocal = (d: Date) =>
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(
      d.getMinutes()
    )}00`;

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NAWAB Grooming House//Reminder//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@nawab-grooming-house`,
    `DTSTAMP:${fmtLocal(new Date())}`,
    `DTSTART:${fmtLocal(start)}`,
    `DTEND:${fmtLocal(end)}`,
    `SUMMARY:${options.title.replace(/\n/g, " ")}`,
    `DESCRIPTION:${options.description.replace(/\n/g, "\\n")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nawab-grooming-reminder.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
