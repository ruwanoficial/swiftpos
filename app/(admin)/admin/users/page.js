import Directory from "../Directory";
import { adminDb } from "../data";
import { readPages } from "@/lib/utils/sales.mjs";
export const metadata = { title: "Users · Ceylonra" };
export default async function Users() {
  const db = await adminDb();
  const rows = await readPages(
    db
      .from("users")
      .select(
        "id,full_name,email,role,is_active,created_at,last_login_at,shops(id,name,slug)",
      )
      .order("created_at", { ascending: false }),
  );
  return <Directory users rows={rows} />;
}
