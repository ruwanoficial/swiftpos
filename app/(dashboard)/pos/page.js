import {readPages} from "@/lib/utils/sales.mjs";
import {getBranch,localProducts} from "@/lib/branches";

import { Lock as UiLock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import PosTerminal from "./PosTerminal";

export const metadata = { title: "POS Terminal" };

export default async function PosPage() {
  const supabase = await createClient();
  const branch=await getBranch();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("users")
    .select("shop_id, full_name")
    .eq("id", user.id)
    .single();

  if(!profile?.shop_id)redirect("/dashboard");
  // Keep billing accessible while trial sales are paused.
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan, status, trial_ends_at")
    .eq("shop_id", profile.shop_id)
    .single();

  const trialEnds = sub?.trial_ends_at ? new Date(sub.trial_ends_at) : null;
  const trialExpired = sub?.plan === "trial" && trialEnds && trialEnds <= new Date();

  if (trialExpired) {
    // Trial ended — show upgrade wall
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-gray-50 dark:bg-[#111]">
        <div className="text-5xl mb-4"><UiLock aria-hidden="true" className="inline-block align-middle shrink-0" size="1em"/></div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Trial Expired</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-sm mb-6 text-sm leading-relaxed">
          Your 3-day free trial has ended. Upgrade to a plan to continue processing sales.
        </p>
        <div className="flex gap-3">
          <Link href="/billing"
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-bold rounded-xl transition-colors">
            View plans →
          </Link>
        </div>
      </div>
    );
  }

  const catalogPage = query => readPages(query).then(data => ({data})).catch(error => ({error}));
  const [{ data: products,error:productError }, { data: categories,error:categoryError }, { data: loyaltyProgram }] = await Promise.all([
    catalogPage(supabase
      .from("products")
      .select("id, name, sku, barcode, selling_price, cost_price, stock_quantity, track_stock, category_id, product_images(url, is_primary), product_variants(id, shop_id, name, stock_quantity, is_active, selling_price, cost_price, sku, barcode)")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .eq("show_on_pos", true)
      .order("name")),
    catalogPage(supabase
      .from("categories")
      .select("id, name")
      .eq("shop_id", profile.shop_id)
      .eq("is_active", true)
      .order("name")),
    supabase
      .from("loyalty_programs")
      .select("is_active, rupees_per_point, points_per_rupee, tier_silver_threshold, tier_gold_threshold")
      .eq("shop_id", profile.shop_id)
      .maybeSingle(),
  ]);

  if(productError||categoryError)return <p className="p-6" role="alert">Could not load register stock. <a href="/pos" className="underline">Retry</a></p>;
  const { data: shop } = await supabase
    .from("shops")
    .select("pos_settings, storefront_theme")
    .eq("id", profile.shop_id)
    .single();

  return (
    <PosTerminal
      cashierId={user.id}
      linkedInventory={true}
      locationId={branch?.active} products={localProducts(products ?? [],branch)}
      categories={categories ?? []}
      shopId={profile.shop_id}
      cashierName={profile.full_name ?? "Cashier"}
      loyaltyProgram={loyaltyProgram ?? null}
      posSettings={shop?.pos_settings ?? null}
    />
  );
}
