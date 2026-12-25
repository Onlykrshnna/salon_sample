import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";

export async function createSupabaseServerAuthClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component — middleware or client refresh handles writes.
        }
      },
    },
  });
}

export function getAllowedAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}

export interface AdminAuthResult {
  authorized: boolean;
  user: User | null;
  reason?: "unauthenticated" | "not_configured" | "forbidden";
}

/**
 * Verifies the active Supabase Auth session on the server using getUser()
 * and strictly matches the authenticated email against ADMIN_EMAIL.
 */
export async function checkAdminAuth(): Promise<AdminAuthResult> {
  const allowedEmail = getAllowedAdminEmail();
  if (!allowedEmail) {
    return { authorized: false, user: null, reason: "not_configured" };
  }

  const supabase = await createSupabaseServerAuthClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { authorized: false, user: null, reason: "unauthenticated" };
  }

  const userEmail = (user.email ?? "").trim().toLowerCase();
  if (!userEmail || userEmail !== allowedEmail) {
    return { authorized: false, user, reason: "forbidden" };
  }

  return { authorized: true, user };
}
