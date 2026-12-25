"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, LogIn, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export function AdminLoginForm({ initialForbidden }: { initialForbidden?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialForbidden
      ? "That account is not authorised to access the admin dashboard. Sign in with the salon owner email."
      : null
  );
  const [magicSent, setMagicSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMagicSent(false);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();

      if (mode === "magic") {
        const redirectTo = `${window.location.origin}/admin`;
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: redirectTo },
        });
        if (otpError) {
          setError(otpError.message);
        } else {
          setMagicSent(true);
        }
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setError(null);
    router.refresh();
  };

  return (
    <div className="bg-warm-white border border-border-light p-6 sm:p-8 space-y-6">
      <div className="grid grid-cols-2 border border-border-light bg-ivory p-1">
        <button
          type="button"
          onClick={() => {
            setMode("password");
            setMagicSent(false);
          }}
          className={cn(
            "h-9 text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
            mode === "password"
              ? "bg-luxury-black text-warm-white font-medium"
              : "text-muted-grey hover:text-luxury-black"
          )}
        >
          Password
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("magic");
            setError(null);
          }}
          className={cn(
            "h-9 text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer",
            mode === "magic"
              ? "bg-luxury-black text-warm-white font-medium"
              : "text-muted-grey hover:text-luxury-black"
          )}
        >
          Magic Link
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 bg-[#f7ece8] border border-[#b45a46]/50 text-[#7d2e1e] text-xs space-y-2"
        >
          <p className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </p>
          {initialForbidden && (
            <button
              type="button"
              onClick={handleSignOut}
              className="underline underline-offset-2 text-[11px] uppercase tracking-wider cursor-pointer"
            >
              Sign out current account
            </button>
          )}
        </div>
      )}

      {magicSent && (
        <div className="p-3.5 bg-forest text-warm-white text-xs flex items-start gap-2.5 border border-gold/40">
          <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
          <span>
            Check your inbox for a sign-in link sent to <strong>{email}</strong>.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
            Owner Email
          </span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@example.com"
            className="w-full h-11 px-3.5 bg-ivory border border-border-light focus:border-luxury-black text-sm outline-none"
          />
        </label>

        {mode === "password" && (
          <label className="block space-y-1.5">
            <span className="text-[11px] uppercase tracking-[0.16em] text-luxury-black font-medium">
              Password
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-11 px-3.5 bg-ivory border border-border-light focus:border-luxury-black text-sm outline-none"
            />
          </label>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-luxury btn-luxury-dark w-full h-11 text-xs uppercase tracking-[0.16em] font-medium inline-flex items-center justify-center gap-2 rounded-[2px] cursor-pointer disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Please wait…</span>
            </>
          ) : mode === "password" ? (
            <>
              <LogIn className="w-4 h-4" />
              <span>Sign In to Admin</span>
            </>
          ) : (
            <>
              <Mail className="w-4 h-4" />
              <span>Send Magic Link</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
