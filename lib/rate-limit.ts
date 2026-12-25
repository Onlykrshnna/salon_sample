import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Supabase-backed atomic rate limiter using public.check_rate_limit RPC.
 * Works reliably across serverless instances (Vercel) with no in-memory state.
 * Requires running supabase/rate_limits.sql in Supabase SQL Editor.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase.rpc("check_rate_limit", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    console.error("Supabase rate limit RPC failed:", error.code, error.message);
    // Do not completely break availability/booking if the SQL migration hasn't been executed yet,
    // while loudly logging the missing function/table error.
    if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01") {
      console.error(
        "ACTION REQUIRED: Run supabase/rate_limits.sql in your Supabase SQL Editor to enable persistent rate limiting."
      );
      return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
    }
    return { allowed: false, remaining: 0, retryAfterSeconds: 30 };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { allowed: true, remaining: limit, retryAfterSeconds: 0 };
  }

  return {
    allowed: Boolean(row.allowed),
    remaining: Number(row.remaining ?? 0),
    retryAfterSeconds: Number(row.retry_after_seconds ?? 0),
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
