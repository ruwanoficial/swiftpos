import {getBranch} from "@/lib/branches";
import "@/components/dashboard/owner-theme.css";
import "./mobile-theme.css";
import { deletionDeadline } from "@/lib/billing-plans.mjs";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import TrialBanner from "@/components/dashboard/TrialBanner";

export const metadata = {robots:{index:false,follow:false}};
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
      <p className="my-4">Your account has no active shop. Contact the Ceylonra administrator to check your access.</p>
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
    .select("*")
    .eq("shop_id", profile.shop_id)
    .single();

  const branch=await getBranch();
  const shop = profile.shops;
  const userProfile = { ...profile, email: user.email };

  // Compute trial state server-side for the banner
  const now = new Date();
  const trialEnds = subscription?.trial_ends_at ? new Date(subscription.trial_ends_at) : null;
  const isOnTrial = subscription?.plan === "trial";
  const isExpired = isOnTrial && trialEnds && trialEnds <= now;

  const daysLeft = trialEnds ? Math.max(0, Math.ceil((trialEnds - now) / (1000 * 60 * 60 * 24))) : null;

  const showBanner = isOnTrial && daysLeft !== null;

  return (
    <div className="owner-panel flex h-dvh flex-col">
      {showBanner && (
        <TrialBanner
          daysLeft={daysLeft}
          isExpired={isExpired}
          deadline={deletionDeadline(subscription.trial_delete_at)}
        />
      )}
      <div className="flex flex-1 min-h-0">
        <Sidebar shop={branch && (!branch.current.is_default || branch.locations.length>1) ? {...shop,name:shop.name+" · "+branch.current.name}:shop} subscription={subscription} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Topbar user={userProfile} subscription={subscription} />
          <main className="owner-workspace flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </div>
  );
}
