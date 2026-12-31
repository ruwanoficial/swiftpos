// Run with node tests/newline.cjs after installing @electric-sql/pglite in a test workspace.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { PGlite } = require("@electric-sql/pglite");
const read = (f) =>
  fs.readFileSync("database/" + f, "utf8").replaceAll("\r", "");
const schema = read("schema.sql");
const db = new PGlite();
const id = () => crypto.randomUUID();
const shop = id(),
  staff = id(),
  product = id(),
  other = id(),
  variant = id(),
  category = id();
const value = async (sql) => Object.values((await db.query(sql)).rows[0])[0];
async function setup() {
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;
 create function auth.uid() returns uuid language sql as $$select null::uuid$$;
 create table users(id uuid primary key,shop_id uuid);
 create table shops(id uuid primary key, storefront_theme text,storefront_enabled boolean default true,order_next_number int default 1,order_prefix text default 'ORD');
 create table brands(id uuid,shop_id uuid);create table product_images(id uuid,shop_id uuid);
 alter table shops add column theme_settings jsonb,add column storefront_primary_color text,add column storefront_accent_color text,add column storefront_tagline text,add column storefront_announcement text,add column logo_url text,add column name text,add column description text,add column whatsapp text,add column phone text,add column email text,add column address_line1 text,add column city text;
 create table categories(id uuid primary key, shop_id uuid,is_active boolean default true,show_on_storefront boolean default true);
 insert into users values('${staff}','${shop}');
 insert into shops(id,storefront_theme) values('${shop}','breeze');
 insert into categories(id,shop_id) values('${category}','${shop}');`);
  await db.exec(schema.match(/CREATE TYPE [^;]+;/g).join("\n"));
  for (const name of [
    "locations",
    "subscriptions",
    "products",
    "product_variants",
    "orders",
    "order_items",
    "payments",
    "storefront_orders",
    "storefront_order_items",
    "inventory_logs",
  ]) {
    const start = schema.indexOf("CREATE TABLE " + name + " (");
    const sql = schema.slice(start, schema.indexOf("\n);", start) + 3);
    await db.exec(
      sql
        .replaceAll("uuid_generate_v4()", "gen_random_uuid()")
        .replace(
          / REFERENCES \w+\(id\)( ON DELETE (CASCADE|SET NULL|RESTRICT))?/gi,
          "",
        ),
    );
  }
  await db.exec(
    read("migrations/phase4_promotions_coupons_loyalty.sql")
      .match(/ALTER TABLE orders ADD COLUMN[^;]+;/gi)
      .join("\n")
      .replace(/ REFERENCES \w+\(id\)( ON DELETE SET NULL)?/gi, ""),
  );
  await db.exec(
    "alter table storefront_orders add column payment_status text,add column payment_method text;",
  );
  await db.exec(
    schema.slice(
      schema.indexOf("CREATE OR REPLACE FUNCTION generate_document_number"),
      schema.indexOf("-- Update customer stats on order"),
    ),
  );
  const migration = read("migrations/phase14_newline.sql");
  await db.exec(migration);
  assert.equal(await value("select storefront_show_prices from shops"), true);
  assert.equal(await value("select storefront_allow_orders from shops"), false);
  await db.exec(
    "update shops set storefront_delivery_fee=2, storefront_allow_orders=true, storefront_show_prices=false",
  );
  await db.exec(migration);
  assert.equal(await value("select storefront_show_prices from shops"), false);
  assert.equal(await value("select storefront_allow_orders from shops"), true);
  assert.equal(
    await value("select storefront_delivery_fee::int from shops"),
    2,
  );
  await db.exec("update shops set storefront_show_prices=true");
  await db.exec(`update shops set storefront_theme='newline';
 insert into products(id,shop_id,name,slug,category_id,selling_price,stock_quantity) values('${product}','${shop}','Laptop','laptop','${category}',100,5),('${other}','${id()}','Other','other',null,100,9);`);
}
async function test() {
  await setup();
  const rev = () =>
    value("select version from newline_revisions where shop_id='" + shop + "'");
  const a = await rev();
  assert.ok(a);
  const extra = id();
  await db.exec(
    "insert into categories(id,shop_id) values('" + extra + "','" + shop + "')",
  );
  const b = await rev();
  assert.notEqual(a, b);
  await db.exec("delete from categories where id='" + extra + "'");
  assert.notEqual(await rev(), b);
  const key = id(),
    line = { id: product, qty: 2, price: 100 };
  const buy = (items = [line], total = 202, k = id()) =>
    db.query("select newline_checkout($1,$2,$3,$4,$5)", [
      shop,
      k,
      JSON.stringify(items),
      JSON.stringify({
        name: "Test",
        phone: "0000000000",
        address: "Local test",
      }),
      total,
    ]);
  const stock = () =>
    value("select stock_quantity from products where id='" + product + "'");
  await assert.rejects(buy([line, { ...line, id: other }], 402), /unavailable/);
  await assert.rejects(buy([{ ...line, price: 1 }], 4), /Price changed/);
  await assert.rejects(buy([line], 200), /total changed/);
  await db.exec("update categories set show_on_storefront=false");
  await assert.rejects(buy(), /unavailable/);
  await db.exec("update categories set show_on_storefront=true");
  assert.equal(await stock(), 5);
  await buy([line], 202, key);
  await buy([line], 202, key);
  assert.equal(await stock(), 3);
  assert.equal(
    await value("select count(*)::int from storefront_order_items"),
    1,
  );
  const register = () =>
    db.query("select newline_register($1,$2,$3)", [
      JSON.stringify({
        shop_id: shop,
        user_id: staff,
        order_number: id(),
        subtotal: 200,
        total: 200,
        discount_amount: 0,
        payment_method: "cash",
      }),
      JSON.stringify([
        {
          product_id: product,
          product_name: "Laptop",
          quantity: 2,
          unit_price: 100,
          total: 200,
        },
      ]),
      JSON.stringify([{ method: "cash", amount: 200 }]),
    ]);
  await register();
  assert.equal(await stock(), 1);
  await assert.rejects(register(), /Insufficient stock/);
  await assert.rejects(buy(), /Insufficient stock/);
  assert.equal(await value("select count(*)::int from orders"), 1);
  await db.exec(
    "update storefront_orders set status='cancelled';update storefront_orders set status='cancelled'",
  );
  assert.equal(await stock(), 3);
  await db.exec(
    `insert into product_variants(id,shop_id,product_id,name,selling_price,stock_quantity) values('${variant}','${shop}','${product}','Blue',125,2)`,
  );
  await assert.rejects(buy(), /variant/);
  await buy([{ ...line, price: 125, variant }], 252);
  assert.equal(await value("select stock_quantity from product_variants"), 0);
  await db.exec("update storefront_orders set status='cancelled'");
  assert.equal(await value("select stock_quantity from product_variants"), 2);
  await db.exec("update products set track_stock=false");
  await buy([{ ...line, price: 125, variant, qty: 4 }], 502);
  assert.equal(await value("select stock_quantity from product_variants"), 2);
  await db.exec("update shops set storefront_allow_orders=false");
  await assert.rejects(buy(), /disabled/);
  const prepaid = read("migrations/phase15_prepaid.sql");
  await db.exec(prepaid);
  await db.exec(prepaid);
  await db.exec(
    `update shops set storefront_allow_orders=true,theme_settings='{"newline":{"prepay":true}}'`,
  );
  await db.exec("alter table users add column is_active boolean default true, add column role text;create table notifications(shop_id uuid,type text,title text,body text,link text);update shops set theme_settings='{}'")
  await db.exec(`
    create function update_updated_at_column() returns trigger language plpgsql as $$
    begin new.updated_at=now(); return new; end $$;
    create trigger legacy_timestamp before update on notifications
      for each row execute function update_updated_at_column();
    insert into notifications(type,link) values('storefront_order','/dashboard/storefront-admin');
  `)
  const online=read("migrations/phase20_online_orders.sql")
  await db.exec(online)
  await db.exec(online)
  assert.equal(await value("select count(*)::int from notifications where updated_at is not null and link='/online-orders'"),1)
  await db.exec("delete from notifications where shop_id is null")
  const transferId = id(),
    buyer = id();
  const orderItems = [{ ...line, variant, price: 125, qty: 1 }];
  await assert.rejects(buy(orderItems, 125), /Sign in/);
  const place = (amount) =>
    db.query("select newline_checkout($1,$2,$3,$4,$5)", [
      shop,
      transferId,
      JSON.stringify(orderItems),
      JSON.stringify({
        name: "Buyer",
        phone: "0770000000",
        email: "test@example.org",
        buyer_id: buyer,
      }),
      amount,
    ]);
  await assert.rejects(place(127), /total changed/);
  await place(125);
  const receipt="insert into storefront_payment_slips(order_id,shop_id,mime,slip) select id,shop_id,'image/png','test' from storefront_orders where buyer_id is not null"
  await db.exec(receipt)
  await assert.rejects(db.exec(receipt),/duplicate key/)
  assert.equal(await value("select count(*)::int from notifications where link='/online-orders'"),2)
  assert.equal(await value("select count(*)::int from storefront_orders where slip_received_at is not null and payment_status='pending'"),1)
  await place(125);
  const where = " where newline_key='" + transferId + "'";
  assert.equal(
    await value("select count(*)::int from storefront_orders" + where),
    1,
  );
  assert.equal(
    await value("select payment_method from storefront_orders" + where),
    "bank_transfer",
  );
  assert.equal(
    await value("select delivery_fee::int from storefront_orders" + where),
    0,
  );
  assert.equal(
    await value("select buyer_id from storefront_orders" + where),
    buyer,
  );
  const change = (patch) =>
    db.exec("update storefront_orders set " + patch + where);
  await assert.rejects(change("status='preparing'"), /Verify payment/);
  await assert.rejects(
    change("status='shipped', tracking_number='TR123'"),
    /Verify payment/,
  );
  await change("payment_status='paid',status='confirmed'");
  assert.equal(await value("select count(*)::int from notifications where type='payment' and body like '%bank transfer' and link='/online-orders'"),1)
  await change("status='preparing'");
  await change("status='ready'");
  await assert.rejects(change("status='shipped'"), /Tracking number/);
  await change("status='shipped',tracking_number='TR123'");
  await change("status='delivered'");
  await assert.rejects(change("status='cancelled'"), /Cannot cancel/);
  await db.exec(
    "create table customers(id uuid,shop_id uuid, points_balance int default 0,lifetime_points int default 0,loyalty_tier text,total_spent numeric default 0,total_orders int default 0);",
  );
  const phase4 = read("migrations/phase4_promotions_coupons_loyalty.sql");
  for (const table of [
    "coupon_codes",
    "coupon_uses",
    "loyalty_programs",
    "points_transactions",
  ]) {
    const start = phase4.indexOf("CREATE TABLE IF NOT EXISTS " + table + " (");
    await db.exec(
      phase4
        .slice(start, phase4.indexOf("\n);", start) + 3)
        .replaceAll("uuid_generate_v4()", "gen_random_uuid()")
        .replace(/ REFERENCES \w+\(id\)( ON DELETE (CASCADE|SET NULL))?/gi, ""),
    );
  }
  const startTriggers=schema.indexOf("CREATE OR REPLACE FUNCTION update_customer_stats")
  await db.exec(schema.slice(startTriggers,schema.indexOf("EXECUTE FUNCTION update_customer_stats();",startTriggers)+"EXECUTE FUNCTION update_customer_stats();".length))
  const domains = read("migrations/phase13_pos_custom_domains.sql");
  await db.exec(domains);
  await db.exec(domains);
  await db.query("select storefront_custom_domain, pos_custom_domain from shops");
  const pcMart = read("migrations/phase17_pc_mart.sql");
  await db.exec(pcMart);
  await db.exec(pcMart);
  const added = await db.query("insert into shops(id,storefront_custom_domain) values(gen_random_uuid(),'example.lk') returning storefront_theme");
  assert.equal(added.rows[0].storefront_theme,"newline");
  await assert.rejects(db.exec("insert into shops(id,storefront_custom_domain) values(gen_random_uuid(),'www.example.lk')"), /unique/i);
  const phase16 = read("migrations/phase16_pos.sql");
  await db.exec(phase16);
  await db.exec(phase16);
  await db.exec(
    "update products set track_stock=true;update shops set storefront_theme='breeze';alter table orders alter column completed_at drop default;",
  );
  const checkoutKey = id(),
    client = id();
  await db.query("insert into customers(id,shop_id) values($1,$2)", [
    client,
    shop,
  ]);
  await db.query("insert into loyalty_programs(shop_id) values($1)", [shop]);
  const sale = (key = checkoutKey, qty = 1, extra = {}) =>
    db.query("select pos_register($1,$2,$3) as receipt", [
      JSON.stringify({
        checkout_key: key,
        shop_id: shop,
        user_id: staff,
        customer_id: client,
        total: 100 * qty,
        subtotal: 100 * qty,
        amount_paid: 100 * qty,
        payment_method: "cash",
        discount_amount: 0,
        coupon_discount: 0,
        points_redeemed: 0,
        points_discount: 0,
        change_amount: 0,
        ...extra,
      }),
      JSON.stringify([
        {
          product_id: product,
          quantity: qty,
          unit_price: 100,
          product_name: "Laptop",
          total: 100 * qty,
        },
      ]),
      JSON.stringify([{ method: "cash", amount: 100 * qty }]),
    ]);
  // Fail at payment insertion, after the order and inventory writes.
  await db.exec("alter table payments add constraint simulated_failure check(amount<0) not valid")
  await assert.rejects(sale(), /simulated_failure/)
  assert.equal(await stock(),3)
  assert.equal(await value("select total_orders from customers"),0)
  await db.exec("alter table payments drop constraint simulated_failure")
  const first = (await sale()).rows[0].receipt;
  assert.ok(first.completed_at);
  assert.equal((await sale()).rows[0].receipt.id, first.id);
  assert.equal(await stock(), 2);
  assert.equal(await value("select points_balance from customers"), 1);
  await assert.rejects(sale(checkoutKey, 2), /already submitted/);
  await assert.rejects(sale(id(), 4), /Insufficient stock/);
  await assert.rejects(sale(id(), 1, { amount_paid: 0 }), /Payment mismatch/);
  assert.equal(await stock(), 2);
  assert.equal(
    await value(
      "select count(*)::int from orders where checkout_key is not null",
    ),
    1,
  );
  assert.equal(
    await value(
      "select count(*)::int from payments where order_id='" + first.id + "'",
    ),
    1,
  );
  assert.equal(await value("select total_orders from customers"),1)
  assert.equal(await value("select count(*)::int from inventory_logs where reference_id='"+first.id+"'"),1)
  const second = (await sale(id(), 2)).rows[0].receipt;
  const itemId = await value(
    "select id from order_items where order_id='" + second.id + "'",
  );
  const refund = (orderId, previous) =>
    db.query("select pos_refund($1,$2,$3,$4,'test',true)", [
      shop,
      staff,
      orderId,
      JSON.stringify([{ orderItemId: itemId, quantity: 1, previous }]),
    ]);
  await assert.rejects(refund(first.id, 0), /does not belong/);
  await refund(second.id, 0);
  assert.equal(await stock(), 1);
  await assert.rejects(refund(second.id, 0), /Refund quantity changed/);
  assert.equal(
    await value(
      "select refund_amount::int from orders where id='" + second.id + "'",
    ),
    100,
  );
  await refund(second.id, 1);
  assert.equal(await stock(), 2);
  await assert.rejects(refund(second.id, 2), /unavailable/);
  await db.exec("alter table shops add column slug text default 'newline-computers',add column timezone text default 'Asia/Colombo'")
  assert.equal(await value("select total_orders from customers"),1)
  assert.equal(await value("select total_spent::int from customers"),100)
  const diagnostics=await db.query(read("diagnostics/pos_sales.sql"))
  assert.equal(diagnostics.rows.find(r=>r.reference_id===first.id).finding,"Saved")

  const migration=read("migrations/phase21_freshmart.sql")
  await db.exec(migration)
  await db.exec(migration)
  await db.query("update shops set storefront_theme='newline',storefront_enabled=true,storefront_show_prices=true,theme_settings=$1 where id=$2",[JSON.stringify({template:"freshmart",freshmart:{pickup:true,overrides:{[product]:true}}}),shop])
  await db.exec("update products set show_on_storefront=true,is_active=true,stock_quantity=4;update product_variants set stock_quantity=4")
  let pickup=id()
  const move=async(action,data={})=>(await db.query("select market_move($1,$2,$3,$4) as result",[shop,pickup,action,JSON.stringify(data)])).rows[0].result
  const request={customer:"Test",phone:"0771234567",buyer:id(),slot:new Date(Date.now()+86400000),items:[{id:variant,variantId:variant,productId:product,qty:2,tracked:true,price:125}]}
  const count=()=>value("select stock_quantity from product_variants")
  await move("request",request)
  await move("accepted")
  assert.equal(await count(),2)
  await assert.rejects(move("accepted"))
  await move("cancelled")
  assert.equal(await count(),4)
  pickup=id()
  await move("request",request)
  await move("accepted")
  await move("preparing",{packed:[variant]})
  await move("ready")
  await db.exec("update market_pickups set expires=now()-interval '1 second' where status='ready';select market_expire();")
  assert.equal(await count(),4)
  pickup=id()
  await move("request",request)
  await move("accepted")
  await move("preparing",{packed:[variant]})
  await move("ready")
  const payload={order:{checkout_key:id(),shop_id:shop,user_id:staff,total:350,subtotal:350,amount_paid:350,payment_method:"cash",discount_amount:0,coupon_discount:0,points_redeemed:0,points_discount:0,change_amount:0},items:[{product_id:product,variant_id:variant,quantity:2,unit_price:125,product_name:"Packed",total:250},{product_id:product,quantity:1,unit_price:100,product_name:"Extra",total:100}],payments:[{method:"cash",amount:350}]}
  await assert.rejects(move("sale",{...payload,payments:[]}))
  assert.equal(await count(),2)
  const pickupReceipt=await move("sale",payload)
  assert.equal((await move("sale",payload)).id,pickupReceipt.id)
  assert.equal(await count(),2)
  assert.equal(await stock(),3)
  console.log("FreshMart reservations, cancellation and combined pickup sale passed")
  await db.exec(`create or replace function auth.uid() returns uuid language sql as $$select '${staff}'::uuid$$;
  update users set role='owner'; insert into subscriptions(shop_id,max_locations) values('${shop}',2);`)
  await db.exec("create table expenses(shop_id uuid,created_by uuid);create table invoices(shop_id uuid,user_id uuid);")
  const branches=read("migrations/phase26_locations.sql")
  await db.exec(branches)
  await db.exec(branches)
  const action=(op,d)=>db.query('select branch_action($1,$2)',[op,JSON.stringify(d)])
  assert.equal(await value("select (branch_context()->>'limit')::int"),1)
  await db.exec("update subscriptions set max_locations=5")
  assert.equal(await value("select max_locations from subscriptions"),1)
  await assert.rejects(action('create',{name:'Trial branch'}),/Trial includes one location/)
  await db.exec("update subscriptions set plan='pro',max_locations=2")
  await action('create',{name:'West'})
  await assert.rejects(action('create',{name:'East'}),/limit/)
  const main=await value("select my_location(shop_id) from users")
  const west=await value("select id from locations where name='West'")
  const transfer={location:main,to:west,product,quantity:2}
  await action('transfer',transfer)
  assert.equal(await stock(),1)
  await assert.rejects(action('transfer',transfer),/Insufficient/)
  assert.equal(await value("select quantity from branch_stock"),2)
  assert.equal(await value("select count(distinct location_id)::int from inventory_logs where reference_type='transfer'"),2)
  await db.exec("insert into expenses(shop_id,created_by) select shop_id,id from users;insert into invoices(shop_id,user_id) select shop_id,id from users")
  await action('switch',{location:west})
  await db.exec("insert into expenses(shop_id,created_by) select shop_id,id from users;insert into invoices(shop_id,user_id) select shop_id,id from users")
  for(const table of ['orders','expenses','invoices']){
    await db.exec("alter table "+table+" enable row level security;create policy test_read on "+table+" for select using(true);grant select on "+table+" to authenticated;set role authenticated")
    assert.equal(await value("select count(*)::int from "+table),table==='orders'?0:1)
    await db.exec("reset role")
  }
  await assert.rejects(sale(id()),/location/)
  await action('price',{location:west,product,price:110})
  await assert.rejects(sale(id(),1,{location_id:west}),/price/)
  await action('price',{location:west,product,price:100})
  const sold=(await sale(id(),1,{location_id:west})).rows[0].receipt
  assert.equal(sold.location_id,west)
  assert.equal(await value('select quantity from branch_stock'),1)
  const westLine=await value("select id from order_items where order_id='"+sold.id+"'")
  await db.query("select pos_refund($1,$2,$3,$4,'Returned',true)",[shop,staff,sold.id,JSON.stringify([{orderItemId:westLine,previous:0,quantity:1}])])
  assert.equal(await value('select quantity from branch_stock'),2)
  assert.equal(await stock(),1)
  await action("edit",{location:west,name:"West",publish:"on",manager:"Test Manager"})
  assert.equal(await value("select show_on_contact from locations where name='West'"),true)
  const cashier=id()
  await db.query("insert into users(id,shop_id,role,is_active) values($1,$2,'cashier',true)",[cashier,shop])
  await action("assign",{location:west,user:cashier})
  assert.equal(await value("select staff_location(shop_id,id) from users where role='cashier'"),west)
  const variantBalance=await value("select stock_quantity from product_variants where id='"+variant+"'")
  await action('transfer',{...transfer,variant,quantity:1})
  assert.equal(await value("select stock_quantity from product_variants where id='"+variant+"'"),variantBalance-1)
  await action('transfer',{location:west,to:main,variant,product,quantity:1})
  assert.equal(await value("select stock_quantity from product_variants where id='"+variant+"'"),variantBalance)
  await assert.rejects(action("transfer",{...transfer,to:id(),quantity:1}),/locations/)
  await db.exec("update subscriptions set plan='trial'")
  assert.equal(await value("select jsonb_array_length(branch_context()->'locations')"),1)
  assert.equal(await value("select branch_context()->>'active'"),main)
  await assert.rejects(action("switch",{location:west}),/Trial includes one location/)
  await db.exec("update subscriptions set plan='pro',max_locations=3")
  assert.equal(await value("select branch_context()->>'active'"),west)
  await db.exec("update users set role='cashier'")
  await assert.rejects(action('switch',{location:main}),/Owner/)
  console.log("Branch limits, transfers, stale register, prices, checkout and refund passed")
  console.log("Newline and POS transaction tests passed");
}
test()
  .catch((e) => {
    console.error(e.message, e.where, e.detail);
    process.exitCode = 1;
  })
  .finally(() => db.close());
