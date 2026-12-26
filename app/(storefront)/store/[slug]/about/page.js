import { newlinePage } from "@/components/storefront/newline/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ThemeAboutPage from "@/components/storefront/ThemeAboutPage";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: shop } = await supabase.from("shops").select("name, theme_settings").eq("slug", slug).single();
  const ts = shop?.theme_settings ?? {};
  return {
    title: ts?.about?.title || "About Us",
  };
}

export default async function StorefrontAboutPage({ params }) {
  const themed = await newlinePage(await params, "about");
  if (themed) return themed;
  const { slug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", slug)
    .eq("storefront_enabled", true)
    .single();

  if (!shop) notFound();

  const ts = shop.theme_settings ?? {};

  // If about page is explicitly disabled, redirect to home
  if (ts?.about?.enabled === false) notFound();

  return <ThemeAboutPage shop={shop} slug={slug} ts={ts} />;
}
