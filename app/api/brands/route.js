import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

function slugify(str) {
  return str.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("users").select("shop_id").eq("id", user.id).single();
  const { name, description, website_url } = await req.json();

  if (!name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const slug = slugify(name);

  const { data, error } = await supabase.from("brands").insert({
    shop_id: profile.shop_id,
    name: name.trim(),
    slug,
    description: description?.trim() || null,
    website_url: website_url?.trim() || null,
  }).select().single();

  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "A brand with this name already exists" }, { status: 409 });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
