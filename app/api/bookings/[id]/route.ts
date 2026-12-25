import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getServiceById } from "@/data/services";
import { stylists } from "@/data/stylists";
import { salonConfig } from "@/data/salon";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  year: "numeric",
});

const timeLabelFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: salonConfig.timezone,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const ip = getClientIp(request);
  const limit = await checkRateLimit(`booking-status:${ip}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many status requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { error: "Invalid booking ID." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const supabase = getSupabaseAdmin();

    // Select ONLY non-personal fields — never return customer_name, phone, notes, or occasion.
    const { data, error } = await supabase
      .from("appointments")
      .select("id, status, stylist_id, starts_at, ends_at, service_ids, estimated_total_inr")
      .eq("id", id)
      .neq("source", "block")
      .maybeSingle();

    if (error) {
      console.error("GET /api/bookings/[id] query failed:", error.code, error.message);
      return NextResponse.json(
        { error: "Unable to load booking status." },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    const startDate = new Date(String(data.starts_at));
    const endDate = new Date(String(data.ends_at));
    const durationMinutes = Math.max(
      1,
      Math.round((endDate.getTime() - startDate.getTime()) / 60_000)
    );

    const stylist = stylists.find((s) => s.id === data.stylist_id);
    const serviceIds = Array.isArray(data.service_ids) ? (data.service_ids as string[]) : [];
    const mappedServices = serviceIds.map((sid) => {
      const svc = getServiceById(sid);
      return {
        id: sid,
        name: svc?.name ?? sid,
        durationMinutes: svc?.durationMinutes ?? 0,
        priceType: svc?.priceType ?? "fixed",
      };
    });
    const hasVariablePricing = mappedServices.some((s) => s.priceType === "starting");

    return NextResponse.json(
      {
        id: String(data.id),
        status: String(data.status),
        dateIst: dateKeyFmt.format(startDate),
        dateLabel: dateLabelFmt.format(startDate),
        startLabel: timeLabelFmt.format(startDate),
        endLabel: timeLabelFmt.format(endDate),
        startsAt: String(data.starts_at),
        endsAt: String(data.ends_at),
        durationMinutes,
        stylistName: stylist?.name ?? "Stylist",
        serviceIds,
        services: mappedServices.map(({ id: sid, name, durationMinutes: dur }) => ({
          id: sid,
          name,
          durationMinutes: dur,
        })),
        estimatedTotalInr: Number(data.estimated_total_inr ?? 0),
        hasVariablePricing,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("GET /api/bookings/[id] error:", err);
    return NextResponse.json(
      { error: "Unable to load booking status." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
