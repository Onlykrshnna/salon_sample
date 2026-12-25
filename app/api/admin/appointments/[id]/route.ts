import { NextResponse } from "next/server";
import { checkAdminAuth } from "@/lib/supabase/auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { mapAppointmentToAdminView, type RawAppointmentRow } from "@/lib/admin";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await checkAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json(
      {
        error:
          auth.reason === "forbidden"
            ? "Forbidden: your account is not authorised."
            : "Authentication required.",
      },
      { status: auth.reason === "forbidden" ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  const { id } = await context.params;
  if (!UUID_REGEX.test(id)) {
    return NextResponse.json(
      { error: "Invalid appointment ID." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let status = "";
  try {
    const body = (await request.json()) as { status?: unknown };
    status = typeof body.status === "string" ? body.status.trim() : "";
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
    return NextResponse.json(
      { error: "Status must be one of: pending, confirmed, completed, cancelled." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .select(
      "id, source, status, stylist_id, starts_at, ends_at, customer_name, phone, service_ids, estimated_total_inr, occasion, notes, created_at"
    )
    .single();

  if (error) {
    if (error.code === "23P01") {
      return NextResponse.json(
        { error: "Cannot re-activate this slot — another appointment overlaps it." },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    if (error.code === "PGRST116") {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    console.error("Admin update appointment error:", error.code, error.message);
    return NextResponse.json(
      { error: "Unable to update appointment status." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const view = mapAppointmentToAdminView(data as RawAppointmentRow);
  return NextResponse.json(
    {
      item: view,
      confirmWhatsAppUrl: status === "confirmed" ? view.confirmWhatsAppUrl : null,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
