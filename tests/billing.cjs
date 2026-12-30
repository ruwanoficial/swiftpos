const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { PGlite } = require("@electric-sql/pglite");
const db = new PGlite();
const schema = fs.readFileSync("database/schema.sql", "utf8");
const migration = fs.readFileSync(
  "database/migrations/phase18_billing.sql",
  "utf8",
);
async function run() {
  const { PLAN_LIMITS } = await import("../lib/billing-plans.mjs");
  await db.exec(
    "create role anon;create role authenticated;create role service_role;create table shops(id uuid primary key);",
  );
  await db.exec(
    schema.match(/CREATE TYPE subscription_plan .*?;/)[0] +
      schema.match(/CREATE TYPE subscription_status .*?;/)[0] +
      schema
        .match(/CREATE TABLE subscriptions [\s\S]*?\);/)[0]
        .replace("uuid_generate_v4()", "gen_random_uuid()"),
  );
  await db.exec(migration);
  await db.exec(migration);
  await db.exec(
    "create table orders(shop_id uuid); create table storefront_orders(shop_id uuid)",
  );
  const lifecycle = fs.readFileSync(
    "database/migrations/phase19_trial_lifecycle.sql",
    "utf8",
  );
  const legacy = crypto.randomUUID();
  await db.query("insert into shops values($1)", [legacy]);
  await db.query(
    "insert into subscriptions(shop_id,trial_ends_at,created_at) values($1,now()-interval '12 days',now()-interval '15 days')",
    [legacy],
  );
  await db.exec(`
    alter table subscriptions drop column updated_at;
    create function update_updated_at_column() returns trigger language plpgsql as $$
    begin new.updated_at=now(); return new; end $$;
    create trigger legacy_timestamp before update on subscriptions
      for each row execute function update_updated_at_column();
    with merchant as (insert into shops values(gen_random_uuid()) returning id)
    insert into subscriptions(shop_id,plan,monthly_price) select id,'starter',1000 from merchant;
  `);
  await db.exec(lifecycle);
  assert.equal((await db.query("select monthly_price=1490 and updated_at is not null as repaired from subscriptions where plan='starter'")).rows[0].repaired,true);
  await db.exec(lifecycle);
  await db.exec("alter table shops add column slug text default 'test'; alter table storefront_orders add column buyer_id uuid; create schema auth;create table auth.users(id uuid primary key,email text);create table users(id uuid primary key references auth.users on delete cascade,shop_id uuid references shops on delete set null)")
  await db.exec(fs.readFileSync("database/migrations/phase24_shop_logins.sql","utf8"))
  const cleanup = async () =>
    (await db.query("select cleanup_expired_trials('admin@example.org') n")).rows[0].n;
  assert.equal(await cleanup(), 0);
  assert.equal(PLAN_LIMITS.starter.monthly_price, 1490);
  async function newShop(age) {
    const id = crypto.randomUUID();
    await db.query("insert into shops values($1)", [id]);
    const { rows } = await db.query(
      "insert into subscriptions(shop_id) values($1) returning trial_ends_at-created_at=interval '72 hours' trial,trial_delete_at-created_at=interval '240 hours' deadline",
      [id],
    );
    assert.ok(rows[0].trial && rows[0].deadline);
    await db.query(
      "update subscriptions set trial_ends_at=trial_ends_at-$2::interval,created_at=created_at-$2::interval where shop_id=$1",
      [id, age],
    );
    return id;
  }
  const grace = await newShop("239 hours");
  for (const table of ["orders", "storefront_orders"])
    await assert.rejects(
      db.query("insert into " + table + " values($1)", [grace]),
      /Trial expired/,
    );
  assert.equal(await cleanup(), 0);
  const due = await newShop("241 hours");
  await db.query("insert into auth.users values($1,'staff@example.org')",[due])
  await db.query("insert into users values($1,$1)",[due])
  assert.equal(await cleanup(), 1);
  assert.equal((await db.query("select id from auth.users")).rows.length,0)
  assert.equal(
    (await db.query("select from shops where id=$1", [due])).rows.length,
    0,
  );
  const protectedShop = await newShop("12 days");
  const transfer = async (ref) =>
    (
      await db.query(
        "insert into billing_transfers(shop_id,submitted_by,plan,amount,method,reference) values($1,gen_random_uuid(),'starter',1490,'bank_transfer',$2) returning id",
        [protectedShop, ref],
      )
    ).rows[0].id;
  const review = async (id, approve) =>
    db.query(
      "select review_billing_transfer($1,gen_random_uuid(),$2,'test',$3)",
      [id, approve, JSON.stringify(PLAN_LIMITS.starter)],
    );
  const pending = await transfer("temporary");
  assert.equal(await cleanup(), 0);
  await review(pending, false);
  const retry = await transfer("final");
  await review(retry, true);
  assert.equal(await cleanup(), 0);
  const paid = (
    await db.query("select * from subscriptions where shop_id=$1", [
      protectedShop,
    ])
  ).rows[0];
  assert.equal(paid.trial_delete_at, null);
  assert.equal(Number(paid.monthly_price), 1490);
  const rejected = await newShop("11 days");
  await db.query(
    "insert into billing_transfers(shop_id,submitted_by,plan,amount,method,reference,status) values($1,gen_random_uuid(),'starter',1490,'bank_transfer','no','rejected')",
    [rejected],
  );
  assert.equal(await cleanup(), 1);
  assert.equal(await cleanup(), 0);
  console.log(
    "Trial deadline, grace period, payment protection and automatic cleanup passed",
  );
  const shop = crypto.randomUUID(),
    admin = crypto.randomUUID(),
    owner = crypto.randomUUID();
  await db.query("insert into shops values($1)", [shop]);
  await db.query("insert into subscriptions(shop_id) values($1)", [shop]);
  async function submit(ref) {
    return (
      await db.query(
        "insert into billing_transfers(shop_id,submitted_by,plan,amount,method,reference) values($1,$2,'pro',3999,'bank_transfer',$3) returning id",
        [shop, owner, ref],
      )
    ).rows[0].id;
  }
  const decide = (id, approve) =>
    db.query("select review_billing_transfer($1,$2,$3,'verified',$4)", [
      id,
      admin,
      approve,
      JSON.stringify(PLAN_LIMITS.pro),
    ]);
  const sub = async () =>
    (
      await db.query(
        "select *,current_period_end + interval '1 month' next_end from subscriptions where shop_id=$1",
        [shop],
      )
    ).rows[0];
  const reject = await submit("x1");
  await assert.rejects(submit("x2"), /unique/);
  await decide(reject, false);
  assert.equal((await sub()).plan, "trial");
  const receipt = await submit("x1");
  await decide(receipt, true);
  const first = await sub();
  assert.equal(first.plan, "pro");
  assert.equal(first.max_staff, 20);
  assert.equal(Number(first.monthly_price), 3999);
  assert.equal(first.trial_ends_at, null);
  await assert.rejects(decide(receipt, true), /Already reviewed/);
  const dupe = await submit("X1");
  await assert.rejects(decide(dupe, true), /unique/);
  assert.deepEqual((await sub()).current_period_end, first.current_period_end);
  await decide(dupe, false);
  await decide(await submit("x2"), true);
  assert.deepEqual((await sub()).current_period_end, first.next_end);
  await db.exec("set role authenticated");
  await assert.rejects(cleanup(), /permission denied/);
  await assert.rejects(
    db.query("select slip from billing_transfers"),
    /permission denied/,
  );
  await assert.rejects(decide(receipt, true), /permission denied/);
  console.log(
    "Subscription permissions, approval, rejection, duplicate payments and renewals passed",
  );
}
run()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.close());
