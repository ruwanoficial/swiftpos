import { createClient } from "@/lib/supabase/server";
import StaffClient from "./StaffClient";

export const metadata = { title: "Staff" };

export default async function StaffPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("users").select("shop_id, role").eq("id", user.id).single();
  const shopId = profile.shop_id;

  const [{ data: staff }, { data: invites }] = await Promise.all([
    supabase.from("users")
      .select("id, full_name, email, phone, role, is_active, created_at")
      .eq("shop_id", shopId)
      .order("created_at"),

    supabase.from("staff_invites")
      .select("id, email, role, created_at, expires_at, accepted_at")
      .eq("shop_id", shopId)
      .is("accepted_at", null)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <StaffClient
      staff={staff ?? []}
      invites={invites ?? []}
      currentUserId={user.id}
      currentUserRole={profile.role ?? "owner"}
    />
  );
}
