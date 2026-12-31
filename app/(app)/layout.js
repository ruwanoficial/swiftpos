import "@/components/dashboard/owner-theme.css";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MobileNav from "@/components/app/MobileNav";

export const metadata = {robots:{index:false,follow:false},
  title: { default: "Ceylonra", template: "%s | Ceylonra" },
};

export default async function AppLayout({ children }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("shop_id, full_name, role, shops(name, logo_url, slug)")
    .eq("id", user.id)
    .single();

  if (!profile?.shop_id || !profile.shops) redirect("/dashboard");

  return (
    <div className="owner-panel flex flex-col h-dvh [overflow-wrap:anywhere] overflow-hidden">
      {/* Safe area top — for notch phones */}
      <div className="safe-top" />

      {/* Scrollable content */}
      <main className="flex-1 min-h-0 w-full max-w-xl mx-auto overflow-y-auto overscroll-contain">
        {children}
      </main>

      {/* Bottom navigation */}
      <MobileNav shop={profile.shops} userName={profile.full_name} />
    </div>
  );
}
