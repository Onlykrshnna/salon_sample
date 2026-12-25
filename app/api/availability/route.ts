import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { calculatePricingSummary } from "@/lib/pricing";
import { getServiceById } from "@/data/services";
import { stylists } from "@/data/stylists";
import {
  BLOCKING_STATUSES,
  computeFreeSlotsForDate,
  getIstDayBoundsMs,
  isValidDateStr,
  type BusyInterval,
} from "@/lib/availability";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`availability:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many availability requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date")?.trim() ?? "";
    const stylistParam = searchParams.get("stylist")?.trim() ?? "";
    const serviceIdsRaw = searchParams.get("serviceIds")?.trim() ?? "";

    if (!isValidDateStr(dateStr)) {
      return NextResponse.json(
        { error: "Invalid date. Expected YYYY-MM-DD." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const requestedIds = serviceIdsRaw
      ? serviceIdsRaw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const validIds = requestedIds.filter((id) => Boolean(getServiceById(id)));
    if (requestedIds.length > 0 && validIds.length !== requestedIds.length) {
      return NextResponse.json(
        { error: "One or more service IDs are invalid." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Recalculate duration strictly on the server from lib/pricing.ts
    const pricing = validIds.length > 0 ? calculatePricingSummary(validIds) : null;
    const durationMinutes = Math.max(pricing?.totalDuration ?? 30, 15);

    const allStylistIds = stylists.map((s) => s.id);
    let candidateStylistIds = allStylistIds;
    let normalizedStylist = "any";

    if (stylistParam && stylistParam !== "any" && stylistParam !== "null") {
      if (!allStylistIds.includes(stylistParam)) {
        return NextResponse.json(
          { error: "Invalid stylist ID." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      candidateStylistIds = [stylistParam];
      normalizedStylist = stylistParam;
    }

    const { dayStartIso, dayEndIso } = getIstDayBoundsMs(dateStr);
    const supabase = getSupabaseAdmin();

    // Select ONLY scheduling columns — never fetch customer names, phones, emails, or notes.
    let query = supabase
      .from("appointments")
      .select("stylist_id, starts_at, ends_at")
      .in("status", [...BLOCKING_STATUSES])
      .lt("starts_at", dayEndIso)
      .gt("ends_at", dayStartIso);

    if (candidateStylistIds.length === 1) {
      query = query.eq("stylist_id", candidateStylistIds[0]);
    } else {
      query = query.in("stylist_id", candidateStylistIds);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Availability query failed:", error.code, error.message);
      return NextResponse.json(
        { error: "Unable to load availability right now. Please try again." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const busyIntervals: BusyInterval[] = (data ?? []).map((row) => ({
      stylist_id: String(row.stylist_id),
      startMs: Date.parse(String(row.starts_at)),
      endMs: Date.parse(String(row.ends_at)),
    }));

    const result = computeFreeSlotsForDate({
      dateStr,
      durationMinutes,
      candidateStylistIds,
      busyIntervals,
    });

    // Return ONLY free start times — zero customer data, zero booked slot details.
    return NextResponse.json(
      {
        date: dateStr,
        stylist: normalizedStylist,
        durationMinutes,
        closed: result.closed,
        ...(result.reason ? { reason: result.reason } : {}),
        slots: result.slots,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("GET /api/availability error:", err);
    return NextResponse.json(
      { error: "Unable to load availability right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
