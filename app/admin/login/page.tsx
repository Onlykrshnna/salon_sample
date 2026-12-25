import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { checkAdminAuth } from "@/lib/supabase/auth";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const auth = await checkAdminAuth();
  if (auth.authorized) {
    redirect("/admin");
  }

  const sp = await searchParams;
  const isForbidden = auth.reason === "forbidden" || sp.error === "forbidden";

  return (
    <section className="min-h-[75vh] bg-ivory py-16 sm:py-24 px-5 flex items-center justify-center paper-grain">
      <div className="w-full max-w-[440px] space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-dark-gold pt-2">
            Owner Portal
          </p>
          <h1 className="font-serif text-4xl text-luxury-black font-normal">
            Studio Admin Access
          </h1>
          <p className="text-xs text-muted-grey leading-relaxed">
            Restricted strictly to the salon owner&apos;s verified email address.
          </p>
        </div>

        <AdminLoginForm initialForbidden={isForbidden} />
      </div>
    </section>
  );
}
