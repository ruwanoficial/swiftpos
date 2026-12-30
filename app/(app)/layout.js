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

  if (!profile) redirect("/login");

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] text-white overflow-hidden">
      {/* Safe area top — for notch phones */}
      <div className="safe-top" />

      {/* Scrollable content */}
      <main className="flex-1 overflow-y-auto overscroll-none pb-20">
        {children}
      </main>

      {/* Bottom navigation */}
      <MobileNav shop={profile.shops} userName={profile.full_name} />
    </div>
  );
}
