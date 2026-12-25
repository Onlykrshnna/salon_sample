import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { checkAdminAuth } from "@/lib/supabase/auth";
import { getKolkataNow } from "@/lib/booking";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const auth = await checkAdminAuth();

  if (!auth.authorized || !auth.user) {
    redirect(auth.reason === "forbidden" ? "/admin/login?error=forbidden" : "/admin/login");
  }

  const todayIst = getKolkataNow().dateStr;

  return <AdminDashboard ownerEmail={auth.user.email ?? ""} initialTodayIst={todayIst} />;
}
