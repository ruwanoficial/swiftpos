import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import TrialBanner from "@/components/dashboard/TrialBanner";

export default async function DashboardLayout({ children }) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if(user.email && user.email===process.env.SUPER_ADMIN_EMAIL?.trim()) redirect("/admin");

  const { data: profile } = await supabase
    .from("users")
    .select("*, shops(*)")
    .eq("id", user.id)
    .single();

  if (!profile?.shop_id || !profile.shops) return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-xl font-bold">No shop assigned</h1>
      <p className="my-4">Your account has no active shop. Contact the SwiftPOS administrator to check your access.</p>
      <form action={async function signOut(){
        "use server";
        const client=await createClient();
        await client.auth.signOut({scope:"local"});
        redirect("/login");
      }}><button className="rounded-lg bg-violet-600 px-4 py-2 text-white">Sign out</button></form>
    </main>
  );

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan, status, trial_ends_at, current_period_end, storefront_allowed, quotation_allowed, max_products, max_staff")
    .eq("shop_id", profile.shop_id)
    .single();

  const shop = profile.shops;
  const userProfile = { ...profile, email: user.email };

  // Compute trial state server-side for the banner
  const now = new Date();
  const trialEnds = subscription?.trial_ends_at ? new Date(subscription.trial_ends_at) : null;
  const isOnTrial = subscription?.plan === "trial";
  const isExpired = isOnTrial && trialEnds && trialEnds < now;
  const isAccountActive = subscription?.status === "active";
  const daysLeft = trialEnds ? Math.max(0, Math.ceil((trialEnds - now) / (1000 * 60 * 60 * 24))) : null;

  // Show banner if: on trial AND (expiring soon OR expired)
  const showBanner = isOnTrial && daysLeft !== null && daysLeft <= 7;

  return (
    <div className="flex h-full flex-col">
      {showBanner && (
        <TrialBanner
          daysLeft={daysLeft}
          isExpired={isExpired}
          shopName={shop?.name ?? "your shop"}
        />
      )}
      <div className="flex flex-1 min-h-0">
        <Sidebar shop={shop} subscription={subscription} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Topbar user={userProfile} subscription={subscription} />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}
