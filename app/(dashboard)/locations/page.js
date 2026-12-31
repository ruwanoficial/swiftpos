import { getBranch } from "@/lib/branches";
import { createAdminClient } from "@/lib/supabase/admin";
import { readPages, calendar, orderRows } from "@/lib/utils/sales.mjs";
import Locations from "./Locations";
export const metadata = { title: "Store locations" };
export default async function Page() {
  const ctx = await getBranch();
  if (!ctx)
    return (
      <p className="p-6">
        Store locations need the phase 26 database update. Contact Ceylonra
        support.
      </p>
    );
  if (!ctx.owner)
    return (
      <section className="p-6">
        <h1 className="text-xl font-bold">{ctx.current.name}</h1>
        <p>
          {ctx.current.address} · {ctx.current.phone}
        </p>
        Ask your shop owner to change your assigned location.
      </section>
    );
  const db = createAdminClient(),
    shop = ctx.current.shop_id,
    ids = ctx.locations.map((l) => l.id);
  const clock = calendar();
  const [products, staff, assignments, stock, sales, logs] = await Promise.all([
    readPages(
      db
        .from("products")
        .select(
          "id,name,sku,stock_quantity,selling_price,track_stock,product_variants(id,name,sku,stock_quantity,selling_price,is_active,shop_id)",
        )
        .eq("shop_id", shop)
        .eq("is_active", true),
    ),
    db
      .from("users")
      .select("id,full_name,role")
      .eq("shop_id", shop)
      .eq("is_active", true)
      .neq("role", "owner"),
    db.from("branch_staff").select("*").in("location_id", ids),
    Promise.all(
      ids.map(async (id) => {
        let rows = [];
        for (;;) {
          const result = await db
            .from("branch_stock")
            .select("*")
            .eq("location_id", id)
            .order("product_id")
            .order("variant_id")
            .range(rows.length, rows.length + 499);
          if (result.error) throw result.error;
          rows.push(...result.data);
          if (result.data.length < 500) return rows;
        }
      }),
    ),
    orderRows(
      db,
      shop,
      "location_id,total",
      clock.range(clock.day(new Date()), clock.day(new Date())),
    ),
    db
      .from("inventory_logs")
      .select(
        "id,location_id,quantity,notes,created_at,products(name),product_variants(name)",
      )
      .eq("shop_id", shop)
      .eq("reference_type", "transfer")
      .lt("quantity", 0)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);
  for (const r of [staff, assignments, logs]) if (r.error) throw r.error;
  const items = products
    .flatMap((p) => {
      const variants = p.product_variants?.filter(
        (v) => v.is_active && v.shop_id === shop,
      );
      return variants?.length
        ? variants.map((v) => ({
            ...v,
            name: p.name + " · " + v.name,
            product: p.id,
            variant: v.id,
            track_stock: p.track_stock,
          }))
        : [{ ...p, product: p.id, product_variants: undefined }];
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <Locations
      ctx={{ ...ctx, stock: undefined }}
      items={items}
      stock={stock.flat()}
      staff={staff.data}
      assignments={assignments.data}
      logs={logs.data}
      totals={Object.fromEntries(
        ids.map((id) => [
          id,
          sales
            .filter((s) => s.location_id === id)
            .reduce((sum, o) => sum + Number(o.total), 0),
        ]),
      )}
    />
  );
}
