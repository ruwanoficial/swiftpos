import { newlinePage } from "@/components/storefront/newline/server";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ThemeContactPage from "@/components/storefront/ThemeContactPage";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: shop } = await supabase.from("shops").select("name").eq("slug", slug).single();
  return { title: "Contact Us" };
}

export default async function StorefrontContactPage({ params }) {
  const themed = await newlinePage(await params, "contact");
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

  if (ts?.contact?.enabled === false) notFound();

  return <ThemeContactPage shop={shop} slug={slug} ts={ts} />;
}
