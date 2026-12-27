import {shopMetadata} from "@/components/storefront/newline/seo";
import { newlinePage } from "@/components/storefront/newline/server";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import CheckoutClient from "./CheckoutClient";


export async function generateMetadata({params}){return shopMetadata(await params,"checkout")}

export default async function CheckoutPage({ params }) {
  const themed = await newlinePage(await params, "checkout");
  if (themed) return themed;
  const { slug } = await params;
  const supabase = await createClient();

  const { data: shop } = await supabase
    .from("shops")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!shop) notFound();

  return <CheckoutClient shop={shop} slug={slug} />;
}
