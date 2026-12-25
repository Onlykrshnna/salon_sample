import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client using only public keys (for /admin login).
 * Never pass SUPABASE_SECRET_KEY here.
 */
export function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !anonKey) {
    throw new Error("Missing public Supabase environment variables.");
  }

  return createBrowserClient(url, anonKey);
}
