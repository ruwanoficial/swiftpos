"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import slugify from "slugify";
import { sendEmail } from "@/lib/email/send";
import { welcomeEmail } from "@/lib/email/templates/welcome";

const BUSINESS_THEME = {
  grocery:    { primary: "#15803D", accent: "#22C55E" },
  pharmacy:   { primary: "#0F766E", accent: "#14B8A6" },
  phone:      { primary: "#334155", accent: "#64748B" },
  clothing:   { primary: "#BE123C", accent: "#F43F5E" },
  hardware:   { primary: "#B45309", accent: "#F59E0B" },
  restaurant: { primary: "#92400E", accent: "#D97706" },
  general:    { primary: "#7C3AED", accent: "#A855F7" },
};

const BUSINESS_CATEGORIES = {
  grocery:    ["Vegetables & Fruits", "Dairy & Eggs", "Beverages", "Cleaning & Household", "Snacks & Confectionery", "Rice & Grains"],
  pharmacy:   ["Medicine", "Vitamins & Supplements", "Baby Care", "Personal Care", "Medical Devices", "Wellness"],
  phone:      ["Smartphones", "Accessories", "Laptops & Tablets", "Spare Parts", "Repairs", "Smart Devices"],
  clothing:   ["Men", "Women", "Kids", "Footwear", "Accessories", "Sportswear"],
  hardware:   ["Tools & Equipment", "Plumbing", "Electrical", "Paint & Supplies", "Safety", "Building Materials"],
  restaurant: ["Food", "Beverages", "Desserts & Bakery", "Specials", "Combos", "Snacks"],
  general:    ["General"],
};

export async function registerShop(formData) {
  const supabase = await createClient();
  const admin = createAdminClient();

  const email = formData.get("email");
  const password = formData.get("password");
  const fullName = formData.get("fullName");
  const shopName = formData.get("shopName");
  const phone = formData.get("phone");
  const businessType = formData.get("businessType") || "general";

  const theme = BUSINESS_THEME[businessType] ?? BUSINESS_THEME.general;

  // 1. Create auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (authError) return { error: authError.message };

  if (!authData?.user?.id || authData.user.identities?.length === 0)
    return {error:"Registration could not be completed. If you already have an account, please sign in."};
  if (authData.user.email && authData.user.email === process.env.SUPER_ADMIN_EMAIL?.trim())
    redirect(authData.session ? "/admin" : "/login");

  const userId = authData.user.id;

  // 2. Create shop with theme colors + business type
  let slug = slugify(shopName, { lower: true, strict: true });
  if (!slug) slug = `shop-${Date.now()}`;

  const shopData = {
    name: shopName,
    slug,
    email,
    phone: phone || null,
    storefront_primary_color: theme.primary,
    storefront_accent_color: theme.accent,
    storefront_enabled: true,
  };

  const { data: shop, error: shopError } = await admin.from("shops").insert(shopData).select().single();

  let finalShop = shop;
  if (shopError) {
    const { nanoid } = await import("nanoid");
    const { data: shop2, error: shop2Error } = await admin
      .from("shops").insert({ ...shopData, slug: `${slug}-${nanoid(4)}` }).select().single();
    if (shop2Error) return { error: "Failed to create shop. Please try again." };
    finalShop = shop2;
  }

  // 3. Create user profile
  const { error: userError } = await admin.from("users").insert({
    id: userId,
    shop_id: finalShop.id,
    role: "owner",
    full_name: fullName,
    email,
    phone: phone || null,
  });
  if (userError) return { error: "Failed to create user profile." };

  // 4. Trial subscription — 3 days, full access
  const trialEnd = new Date();
  trialEnd.setDate(trialEnd.getDate() + 3);
  await admin.from("subscriptions").insert({
    shop_id: finalShop.id,
    plan: "trial",
    status: "active",
    max_products: 1000,
    max_staff: 20,
    max_locations: 5,
    storefront_allowed: true,
    quotation_allowed: true,
    trial_ends_at: trialEnd.toISOString(),
  });

  // 5. Default location
  await admin.from("locations").insert({
    shop_id: finalShop.id,
    name: "Main Store",
    is_default: true,
    is_active: true,
  });

  // 6. Seed default categories for the business type
  const cats = BUSINESS_CATEGORIES[businessType] ?? BUSINESS_CATEGORIES.general;
  if (cats.length) {
    await admin.from("categories").insert(
      cats.map((name, i) => ({
        shop_id: finalShop.id,
        name,
        slug: slugify(name, { lower: true, strict: true }) + `-${i}`,
        is_active: true,
        show_on_storefront: true,
        sort_order: i,
      }))
    );
  }

  // 7. Send welcome email (non-blocking)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { subject, html } = welcomeEmail({
    firstName: fullName.split(" ")[0],
    shopName: finalShop.name,
    trialDays: 3,
    dashboardUrl: appUrl + "/dashboard",
    storefrontUrl: appUrl + `/store/${finalShop.slug}`,
  });
  sendEmail({ to: email, subject, html }).catch(() => {});

  redirect("/onboarding");
}
