const { PGlite } = require("@electric-sql/pglite");
const fs = require("node:fs");
const assert = require("node:assert/strict");
async function main() {
  const { collections, resolveTarget } =
    await import("../components/storefront/newline/catalog.mjs");
  const products = [{ id: 1 }, { id: 2, featured: true }];
  assert.deepEqual(
    collections(products, () => true),
    { latest: products, picks: [products[1]] },
  );
  assert.deepEqual(collections(products.slice(0, 1), () => true).picks, [
    products[0],
  ]);
  assert.equal(
    resolveTarget("category:9", [{ id: 9, slug: "ram" }]),
    "category/ram",
  );
  assert.equal(resolveTarget("category:9", []), null);
  assert.equal(resolveTarget("https://example.org", []), null);
  const db = new PGlite();
  const schema = fs.readFileSync("database/schema.sql", "utf8");
  await db.exec(
    "create role anon; create role authenticated; create role service_role; create schema auth; create table auth.users(email text default 'shop@example.org', id uuid primary key default gen_random_uuid());" +
      schema
        .slice(schema.indexOf("CREATE TYPE"), schema.indexOf("-- 12. INDEXES"))
        .replaceAll("uuid_generate_v4()", "gen_random_uuid()"),
  );
  const sql = async (q, values = []) => (await db.query(q, values)).rows;
  const [one, two] = await sql(
    "insert into shops(name,slug) values('Shop','one'),('Shop','two') returning id",
  );
  const [owner] = await sql(
    "insert into auth.users default values returning id",
  );
  await sql(
    "insert into users(id,shop_id,full_name,email) values($1,$2,'Owner','shop@example.org')",
    [owner.id, one.id],
  );
  await sql(
    "insert into products(shop_id,name,slug,selling_price) select id,'Item','test',500 from shops",
  );
  await sql("insert into subscriptions(shop_id) select id from shops");
  let user = { email: "owner@example.org" };
  const client = () => ({
    auth: { getUser: async () => ({ data: { user } }) },
  });
  await db.exec("create table if not exists storefront_orders(shop_id uuid);alter table storefront_orders add column if not exists buyer_id uuid;")
  const migration=fs.readFileSync("database/migrations/phase24_shop_logins.sql","utf8")
  await db.exec(migration)
  await db.exec(migration)
  const admin = () => ({
    async rpc(name,{p_shop,p_slug,p_admin}){
      assert.equal(name,"delete_shop_with_logins")
      const [{ok}]=await sql("select delete_shop_with_logins($1,$2,$3) ok",[p_shop,p_slug,p_admin])
      return {data:ok}
    }
  })
  // Use the real handler with isolated auth and a PostgreSQL-backed query adapter.
  const source = fs
    .readFileSync("app/api/admin/shop-actions/route.js", "utf8")
    .replace(/^import .*$/gm, "")
    .replaceAll("export ", "");
  const post = Function(
    "createClient",
    "createAdminClient",
    "NextResponse",
    "process",
    source + ";return POST",
  )(client, admin, Response, {
    env: { SUPER_ADMIN_EMAIL: "admin@example.org" },
  });
  const attempt = async (confirmation, site = "same-origin") =>
    (
      await post(
        new Request("https://example.org/api/admin/shop-actions", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "sec-fetch-site": site,
          },
          body: JSON.stringify({
            action: "delete_shop",
            shopId: one.id,
            confirmation,
          }),
        }),
      )
    ).status;
  assert.equal(await attempt("one"), 403);
  user.email = "admin@example.org";
  assert.equal(await attempt("one", "cross-site"), 403);
  assert.equal(await attempt(""), 400);
  assert.equal(await attempt("two"), 409);
  assert.equal(await attempt("one"), 200);
  assert.equal(await attempt("one"), 409);
  for (const table of ["products", "subscriptions"])
    assert.deepEqual(await sql("select shop_id from " + table), [
      { shop_id: two.id },
    ]);
  assert.deepEqual(await sql("select id from users"), [])
  assert.deepEqual(await sql("select id from auth.users"), [])
  await db.exec("insert into auth.users(email) values('Admin@example.org'),('buyer@example.org'),('staff@example.org')")
  await sql("insert into users(id,shop_id,full_name,email) select id,$1,'Staff',email from auth.users",[two.id])
  await sql("insert into shops(id,name,slug) values($1,'Other','other')",[one.id])
  await sql("insert into storefront_orders(shop_id,buyer_id,order_number,customer_name,customer_phone,subtotal,total) select $1,id,'123','Buyer','123',10,10 from auth.users where email='buyer@example.org'",[one.id])
  await sql("select delete_shop_with_logins($1,'two','admin@example.org')",[two.id])
  assert.deepEqual(await sql("select email from auth.users order by email"),[{email:'Admin@example.org'},{email:'buyer@example.org'}])
  await db.exec("set role authenticated")
  await assert.rejects(sql("select delete_shop_with_logins($1,'two','admin@example.org')",[two.id]),/permission denied/)
  await db.close();
  console.log("Shop deletion and catalog tests passed");
}
main().catch((e) => {
  console.error(e.message, e.detail);
  process.exitCode = 1;
});
