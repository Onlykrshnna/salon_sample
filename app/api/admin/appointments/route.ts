import { NextResponse } from "next/server";
import { checkAdminAuth } from "@/lib/supabase/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getKolkataNow, normalizeIndianPhone, timeStringToMinutes } from "@/lib/booking";
import { calculatePricingSummary } from "@/lib/pricing";
import { getServiceById } from "@/data/services";
import { stylists } from "@/data/stylists";
import {
  BLOCKING_STATUSES,
  IST_OFFSET,
  getIstDayBoundsMs,
  hasOverlap,
  isValidDateStr,
  isValidTimeStr,
  istMinutesToIso,
  type BusyInterval,
} from "@/lib/availability";
import {
  mapAppointmentToAdminView,
  type AdminAppointmentView,
  type RawAppointmentRow,
} from "@/lib/admin";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const VALID_STATUSES = ["pending", "confirmed", "completed", "cancelled"];

function unauthorizedResponse(reason?: string) {
  return NextResponse.json(
    {
      error:
        reason === "forbidden"
          ? "Forbidden: your account is not authorised to access admin bookings."
          : "Authentication required.",
    },
    { status: reason === "forbidden" ? 403 : 401, headers: NO_STORE_HEADERS }
  );
}

export async function GET(request: Request) {
  const auth = await checkAdminAuth();
  if (!auth.authorized) {
    return unauthorizedResponse(auth.reason);
  }

  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope") ?? "upcoming"; // today | upcoming | all
    const statusFilter = searchParams.get("status")?.trim() ?? "";

    const nowIst = getKolkataNow();
    const { dayStartIso, dayEndIso } = getIstDayBoundsMs(nowIst.dateStr);
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from("appointments")
      .select(
        "id, source, status, stylist_id, starts_at, ends_at, customer_name, phone, service_ids, estimated_total_inr, occasion, notes, created_at"
      )
      .order("starts_at", { ascending: true })
      .limit(200);

    if (scope === "today") {
      query = query.gte("starts_at", dayStartIso).lte("starts_at", dayEndIso);
    } else if (scope === "upcoming") {
      query = query.gte("starts_at", dayStartIso);
    }

    if (statusFilter && VALID_STATUSES.includes(statusFilter)) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Admin list appointments error:", error.code, error.message);
      return NextResponse.json(
        { error: "Unable to load appointments." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    const items = ((data ?? []) as RawAppointmentRow[]).map(mapAppointmentToAdminView);

    // Quick summary counts for today's dashboard
    const todayRows = items.filter((item) => item.dateIst === nowIst.dateStr);

    return NextResponse.json(
      {
        todayIst: nowIst.dateStr,
        items,
        summary: {
          todayTotal: todayRows.filter((i) => i.source !== "block" && i.status !== "cancelled").length,
          todayPending: todayRows.filter((i) => i.status === "pending").length,
          todayConfirmed: todayRows.filter((i) => i.source !== "block" && i.status === "confirmed").length,
          todayWalkIns: todayRows.filter((i) => i.source === "walk_in" && i.status !== "cancelled").length,
          todayBlocks: todayRows.filter((i) => i.source === "block" && i.status !== "cancelled").length,
          upcomingPending: items.filter((i) => i.status === "pending").length,
        },
        // Raw day bounds exposed only for UI display consistency
        windowStart: `${nowIst.dateStr}T00:00:00${IST_OFFSET}`,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("GET /api/admin/appointments error:", err);
    return NextResponse.json(
      { error: "Unexpected error while loading appointments." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

interface AdminCreateBody {
  mode?: unknown; // "walk_in" | "block"
  customerName?: unknown;
  phone?: unknown;
  stylistId?: unknown; // stylist id | "any" (walk_in) | "all" (block)
  serviceIds?: unknown;
  date?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  occasion?: unknown;
  notes?: unknown;
}

function asTrimmed(val: unknown, maxLen: number): string {
  return typeof val === "string" ? val.trim().slice(0, maxLen) : "";
}

export async function POST(request: Request) {
  const auth = await checkAdminAuth();
  if (!auth.authorized) {
    return unauthorizedResponse(auth.reason);
  }

  let body: AdminCreateBody;
  try {
    body = (await request.json()) as AdminCreateBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const mode = asTrimmed(body.mode, 20);
  if (mode !== "walk_in" && mode !== "block") {
    return NextResponse.json(
      { error: "Mode must be either 'walk_in' or 'block'." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const dateStr = asTrimmed(body.date, 10);
  const startTimeStr = asTrimmed(body.startTime, 5);

  if (!isValidDateStr(dateStr) || !isValidTimeStr(startTimeStr)) {
    return NextResponse.json(
      { error: "Please provide a valid date (YYYY-MM-DD) and start time (HH:mm)." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const startMin = timeStringToMinutes(startTimeStr);
  const allStylistIds = stylists.map((s) => s.id);
  const supabase = getSupabaseAdmin();

  // ---- BLOCK TIME (source: 'block', status: 'confirmed') ----
  if (mode === "block") {
    const endTimeStr = asTrimmed(body.endTime, 5);
    if (!isValidTimeStr(endTimeStr)) {
      return NextResponse.json(
        { error: "Please provide a valid end time (HH:mm)." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const endMin = timeStringToMinutes(endTimeStr);
    if (endMin <= startMin) {
      return NextResponse.json(
        { error: "End time must be after start time." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const stylistParam = asTrimmed(body.stylistId, 60);
    const targetIds =
      !stylistParam || stylistParam === "all"
        ? allStylistIds
        : allStylistIds.includes(stylistParam)
        ? [stylistParam]
        : null;

    if (!targetIds) {
      return NextResponse.json(
        { error: "Invalid stylist selected." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const reason = asTrimmed(body.notes, 300) || "Blocked by admin";
    const startsAtIso = istMinutesToIso(dateStr, startMin);
    const endsAtIso = istMinutesToIso(dateStr, endMin);

    const created: AdminAppointmentView[] = [];
    const conflicts: string[] = [];

    for (const sid of targetIds) {
      const { data, error } = await supabase
        .from("appointments")
        .insert({
          source: "block",
          status: "confirmed",
          stylist_id: sid,
          starts_at: startsAtIso,
          ends_at: endsAtIso,
          customer_name: reason,
          phone: null,
          service_ids: [],
          estimated_total_inr: 0,
          occasion: null,
          notes: reason,
        })
        .select(
          "id, source, status, stylist_id, starts_at, ends_at, customer_name, phone, service_ids, estimated_total_inr, occasion, notes, created_at"
        )
        .single();

      if (!error && data) {
        created.push(mapAppointmentToAdminView(data as RawAppointmentRow));
      } else if (error?.code === "23P01") {
        const name = stylists.find((s) => s.id === sid)?.name ?? sid;
        conflicts.push(name);
      } else {
        console.error("Admin block insert failed:", error?.code, error?.message);
        return NextResponse.json(
          { error: "Unable to block time right now." },
          { status: 500, headers: NO_STORE_HEADERS }
        );
      }
    }

    if (created.length === 0 && conflicts.length > 0) {
      return NextResponse.json(
        {
          error: `Could not block time — overlapping appointment(s) exist for: ${conflicts.join(", ")}.`,
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        created,
        conflicts,
        message:
          conflicts.length > 0
            ? `Blocked ${created.length} stylist(s). Skipped due to conflicts: ${conflicts.join(", ")}.`
            : `Blocked time saved (${created.length} stylist${created.length > 1 ? "s" : ""}).`,
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  }

  // ---- WALK-IN (source: 'walk_in', status: 'confirmed') ----
  const customerName = asTrimmed(body.customerName, 100);
  if (customerName.length < 2) {
    return NextResponse.json(
      { error: "Please enter the walk-in guest's name." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let normalizedPhone: string | null = null;
  const rawPhone = asTrimmed(body.phone, 24);
  if (rawPhone) {
    const phoneCheck = normalizeIndianPhone(rawPhone);
    if (!phoneCheck.valid) {
      return NextResponse.json(
        { error: phoneCheck.error ?? "Invalid Indian mobile number." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    normalizedPhone = phoneCheck.normalized;
  }

  if (!Array.isArray(body.serviceIds) || body.serviceIds.length === 0) {
    return NextResponse.json(
      { error: "Select at least one service for the walk-in." },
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

  const pricing = calculatePricingSummary(uniqueServiceIds);
  const totalDuration = Math.max(pricing.totalDuration, 15);
  const endMin = startMin + totalDuration;

  const startsAtIso = istMinutesToIso(dateStr, startMin);
  const endsAtIso = istMinutesToIso(dateStr, endMin);
  const slotStartMs = Date.parse(startsAtIso);
  const slotEndMs = Date.parse(endsAtIso);

  const stylistParam = asTrimmed(body.stylistId, 60);
  const isAny = !stylistParam || stylistParam === "any";
  if (!isAny && !allStylistIds.includes(stylistParam)) {
    return NextResponse.json(
      { error: "Invalid stylist selected." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let candidateIds = [stylistParam];
  if (isAny) {
    const { dayStartIso, dayEndIso } = getIstDayBoundsMs(dateStr);
    const { data: existingRows } = await supabase
      .from("appointments")
      .select("stylist_id, starts_at, ends_at")
      .in("status", [...BLOCKING_STATUSES])
      .in("stylist_id", allStylistIds)
      .lt("starts_at", dayEndIso)
      .gt("ends_at", dayStartIso);

    const busy: BusyInterval[] = (existingRows ?? []).map((row) => ({
      stylist_id: String(row.stylist_id),
      startMs: Date.parse(String(row.starts_at)),
      endMs: Date.parse(String(row.ends_at)),
    }));
    const freeFirst = allStylistIds.filter(
      (id) => !hasOverlap(slotStartMs, slotEndMs, busy, id)
    );
    candidateIds = [...freeFirst, ...allStylistIds.filter((id) => !freeFirst.includes(id))];
  }

  const occasion = asTrimmed(body.occasion, 80) || null;
  const notes = asTrimmed(body.notes, 400) || null;

  for (const sid of candidateIds) {
    const { data, error } = await supabase
      .from("appointments")
      .insert({
        source: "walk_in",
        status: "confirmed",
        stylist_id: sid,
        starts_at: startsAtIso,
        ends_at: endsAtIso,
        customer_name: customerName,
        phone: normalizedPhone,
        service_ids: uniqueServiceIds,
        estimated_total_inr: Math.round(pricing.totalPrice),
        occasion,
        notes,
      })
      .select(
        "id, source, status, stylist_id, starts_at, ends_at, customer_name, phone, service_ids, estimated_total_inr, occasion, notes, created_at"
      )
      .single();

    if (!error && data) {
      return NextResponse.json(
        {
          item: mapAppointmentToAdminView(data as RawAppointmentRow),
          message: "Walk-in added as confirmed.",
        },
        { status: 201, headers: NO_STORE_HEADERS }
      );
    }

    if (error?.code === "23P01") {
      continue;
    }

    console.error("Admin walk-in insert failed:", error?.code, error?.message);
    return NextResponse.json(
      { error: "Unable to save walk-in right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    { error: "That time slot conflicts with an existing appointment or block." },
    { status: 409, headers: NO_STORE_HEADERS }
  );
}
