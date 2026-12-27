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
        "select *,current_period_end + interval '1 month' next_end from subscriptions",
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
