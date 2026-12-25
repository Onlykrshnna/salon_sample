import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { calculatePricingSummary } from "@/lib/pricing";
import { getServiceById } from "@/data/services";
import { stylists } from "@/data/stylists";
import { salonConfig } from "@/data/salon";
import {
  getHoursForDate,
  getKolkataNow,
  minutesToDisplayTime,
  normalizeIndianPhone,
  timeStringToMinutes,
} from "@/lib/booking";
import {
  BLOCKING_STATUSES,
  SAME_DAY_BUFFER_MINUTES,
  getIstDayBoundsMs,
  hasOverlap,
  isValidDateStr,
  isValidTimeStr,
  istMinutesToIso,
  type BusyInterval,
} from "@/lib/availability";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

interface BookingRequestBody {
  customerName?: unknown;
  phone?: unknown;
  serviceIds?: unknown;
  stylistId?: unknown;
  date?: unknown;
  time?: unknown;
  occasion?: unknown;
  notes?: unknown;
  lookReferenceName?: unknown;
}

function asTrimmedString(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  // Basic rate limiting so nobody can spam or block all salon slots
  const ip = getClientIp(request);
  const ipLimit = await checkRateLimit(`bookings:ip:${ip}`, 8, 10 * 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many booking requests from this device. Please wait ${ipLimit.retryAfterSeconds} seconds and try again.`,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(ipLimit.retryAfterSeconds),
        },
      }
    );
  }

  let body: BookingRequestBody;
  try {
    body = (await request.json()) as BookingRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 1. Validate customer name & phone
  const customerName = asTrimmedString(body.customerName, 100);
  if (customerName.length < 2) {
    return NextResponse.json(
      { error: "Please enter your full name (at least 2 characters)." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawPhone = asTrimmedString(body.phone, 24);
  const phoneCheck = normalizeIndianPhone(rawPhone);
  if (!phoneCheck.valid) {
    return NextResponse.json(
      { error: phoneCheck.error ?? "Please enter a valid 10-digit Indian mobile number." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Secondary per-phone rate limit to prevent one phone number blocking multiple slots
  const phoneLimit = await checkRateLimit(`bookings:phone:${phoneCheck.normalized}`, 4, 15 * 60_000);
  if (!phoneLimit.allowed) {
    return NextResponse.json(
      {
        error: "Multiple recent requests received for this mobile number. Please wait before booking again.",
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(phoneLimit.retryAfterSeconds),
        },
      }
    );
  }

  // 2. Validate service IDs strictly against data/services.ts
  if (!Array.isArray(body.serviceIds) || body.serviceIds.length === 0) {
    return NextResponse.json(
      { error: "Please select at least one service." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (body.serviceIds.length > 15) {
    return NextResponse.json(
      { error: "Too many services selected for a single online request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const uniqueServiceIds = Array.from(
    new Set(
      body.serviceIds
        .map((id) => (typeof id === "string" ? id.trim() : ""))
        .filter(Boolean)
    )
  );

  if (uniqueServiceIds.length === 0 || uniqueServiceIds.some((id) => !getServiceById(id))) {
    return NextResponse.json(
      { error: "One or more selected services are invalid." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Never trust price or duration from the client — recalculate strictly on the server
  const pricing = calculatePricingSummary(uniqueServiceIds);
  if (pricing.overlapPairs.length > 0) {
    const overlap = pricing.overlapPairs[0];
    return NextResponse.json(
      {
        error: `${overlap.duplicateItem.name} is already included in ${overlap.packageItem.name}. Please remove the duplicate service before booking.`,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const totalDuration = Math.max(pricing.totalDuration, 15);
  const estimatedTotalInr = Math.round(pricing.totalPrice);

  // 3. Validate stylist ID ("any" / null / empty means try each stylist)
  const rawStylistId =
    body.stylistId === null || body.stylistId === undefined
      ? ""
      : asTrimmedString(body.stylistId, 60);

  const isAnyStylist = !rawStylistId || rawStylistId === "any";
  const allStylistIds = stylists.map((s) => s.id);

  if (!isAnyStylist && !allStylistIds.includes(rawStylistId)) {
    return NextResponse.json(
      { error: "Selected stylist is invalid." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 4. Validate date & time against Asia/Kolkata hours, holidays, and slot interval
  const dateStr = asTrimmedString(body.date, 10);
  const timeStr = asTrimmedString(body.time, 5);

  if (!isValidDateStr(dateStr) || !isValidTimeStr(timeStr)) {
    return NextResponse.json(
      { error: "Please select a valid date and preferred time." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const now = getKolkataNow();
  if (dateStr < now.dateStr) {
    return NextResponse.json(
      { error: "Cannot book an appointment in the past." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const hours = getHoursForDate(dateStr);
  if (hours.closed) {
    return NextResponse.json(
      {
        error: hours.label
          ? `The salon is closed on this date (${hours.label}).`
          : "The salon is closed on this date.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const openMin = timeStringToMinutes(hours.open);
  const closeMin = timeStringToMinutes(hours.close);
  const startMin = timeStringToMinutes(timeStr);
  const endMin = startMin + totalDuration;
  const interval = salonConfig.bookingIntervalMinutes || 30;

  if ((startMin - openMin) % interval !== 0 || startMin < openMin) {
    return NextResponse.json(
      { error: "Selected start time is not a valid booking slot." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (endMin > closeMin) {
    return NextResponse.json(
      {
        error: "Selected services cannot finish before closing time. Please choose an earlier slot.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (dateStr === now.dateStr && startMin <= now.minutesSinceMidnight + SAME_DAY_BUFFER_MINUTES) {
    return NextResponse.json(
      { error: "That time slot has already passed. Please choose a later slot." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // 5. Optional fields (sanitised & capped)
  const occasion = asTrimmedString(body.occasion, 80) || null;
  const lookRef = asTrimmedString(body.lookReferenceName, 120);
  const rawNotes = asTrimmedString(body.notes, 500);
  const combinedNotes = [
    lookRef ? `Look Reference: ${lookRef}` : "",
    rawNotes,
  ]
    .filter(Boolean)
    .join("\n") || null;

  const startsAtIso = istMinutesToIso(dateStr, startMin);
  const endsAtIso = istMinutesToIso(dateStr, endMin);
  const slotStartMs = Date.parse(startsAtIso);
  const slotEndMs = Date.parse(endsAtIso);

  try {
    const supabase = getSupabaseAdmin();

    // Order candidate stylists: if "Any Available", prefer stylists without overlapping rows first
    let candidateIds: string[];
    if (isAnyStylist) {
      const { dayStartIso, dayEndIso } = getIstDayBoundsMs(dateStr);
      const { data: existingRows } = await supabase
        .from("appointments")
        .select("stylist_id, starts_at, ends_at")
        .in("status", [...BLOCKING_STATUSES])
        .in("stylist_id", allStylistIds)
        .lt("starts_at", dayEndIso)
        .gt("ends_at", dayStartIso);

      const busyIntervals: BusyInterval[] = (existingRows ?? []).map((row) => ({
        stylist_id: String(row.stylist_id),
        startMs: Date.parse(String(row.starts_at)),
        endMs: Date.parse(String(row.ends_at)),
      }));

      // Try currently free stylists first (and keep the rest as fallback in case DB state shifted)
      const freeFirst = allStylistIds.filter(
        (id) => !hasOverlap(slotStartMs, slotEndMs, busyIntervals, id)
      );
      const busyAfter = allStylistIds.filter((id) => !freeFirst.includes(id));
      candidateIds = [...freeFirst, ...busyAfter];
    } else {
      candidateIds = [rawStylistId];
    }

    let insertedRow: {
      id: string;
      status: string;
      stylist_id: string;
      starts_at: string;
      ends_at: string;
      estimated_total_inr: number;
    } | null = null;

    let sawConflict = false;

    for (const stylistId of candidateIds) {
      const { data, error } = await supabase
        .from("appointments")
        .insert({
          source: "online",
          status: "pending",
          stylist_id: stylistId,
          starts_at: startsAtIso,
          ends_at: endsAtIso,
          customer_name: customerName,
          phone: phoneCheck.normalized,
          service_ids: uniqueServiceIds,
          estimated_total_inr: estimatedTotalInr,
          occasion,
          notes: combinedNotes,
        })
        .select("id, status, stylist_id, starts_at, ends_at, estimated_total_inr")
        .single();

      if (!error && data) {
        insertedRow = data;
        break;
      }

      // Postgres exclusion constraint violation (overlapping time slot for same stylist)
      if (error?.code === "23P01") {
        sawConflict = true;
        continue;
      }

      console.error("Insert booking error:", error?.code, error?.message);
      return NextResponse.json(
        { error: "Unable to save your booking request right now. Please try again." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (!insertedRow) {
      if (sawConflict) {
        return NextResponse.json(
          {
            code: "SLOT_TAKEN",
            error: "That slot was just taken. We refreshed available times — please pick another slot.",
          },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { error: "No stylists are available for the selected time. Please pick another slot." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const assignedStylist = stylists.find((s) => s.id === insertedRow!.stylist_id);

    return NextResponse.json(
      {
        id: insertedRow.id,
        status: insertedRow.status,
        stylistId: insertedRow.stylist_id,
        stylistName: assignedStylist?.name ?? insertedRow.stylist_id,
        date: dateStr,
        time: timeStr,
        timeLabel: minutesToDisplayTime(startMin),
        durationMinutes: totalDuration,
        estimatedTotalInr: insertedRow.estimated_total_inr,
        hasVariablePricing: pricing.hasVariablePricing,
        services: pricing.selectedServices.map((s) => ({
          id: s.id,
          name: s.name,
          price: s.price,
          priceType: s.priceType,
          durationMinutes: s.durationMinutes,
        })),
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json(
      { error: "Unexpected error while saving your booking request." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
