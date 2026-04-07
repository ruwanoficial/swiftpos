import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Get a platform-level setting (e.g. "marketing_logo_url").
 * Returns null if not set or if the table doesn't exist yet.
 */
export async function getPlatformSetting(key) {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("platform_settings")
      .select("value")
      .eq("key", key)
      .single();
    return data?.value ?? null;
  } catch {
    return null;
  }
}

/**
 * Upsert a platform-level setting.
 */
export async function setPlatformSetting(key, value) {
  const admin = createAdminClient();
  const { error } = await admin.from("platform_settings").upsert(
    { key, value, updated_at: new Date().toISOString() },
    { onConflict: "key" }
  );
  if (error) throw error;
}
