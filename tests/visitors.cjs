const { PGlite } = require("@electric-sql/pglite"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
async function run() {
  const { sourceOf, localDay } = await import("../lib/visitors.mjs");
  assert.equal(localDay(Date.parse("2026-12-31T18:30:00Z")), "2027-01-01");
  assert.equal(sourceOf("https://google.lk/search?q=x"), "Search");
  assert.equal(sourceOf("https://ceylonra.com/register"), "Internal");
  const db = new PGlite();
  await db.exec(
    "create role anon;create role authenticated;create role service_role bypassrls",
  );
  const sql = fs.readFileSync(
    "database/migrations/phase25_visitors.sql",
    "utf8",
  );
  await db.exec(sql);
  await db.exec(sql);
  await db.exec("set role service_role");
  const add = (id, page) =>
    db.query("select record_platform_visit($1,$2,'Direct','Mobile')", [
      id,
      page,
    ]);
  const id = crypto.randomUUID();
  await add(id, "/");
  await add(id, "/");
  await add(id, "/hardware");
  await add(crypto.randomUUID(), "/");
  const report = async (days) =>
    (await db.query("select platform_traffic($1) as r", [days])).rows[0].r;
  const result = await report(7);
  assert.equal(result.recent, 2);
  assert.equal(result.devices.Mobile, 3);
  assert.equal(result.daily[localDay()].visitors, 2);
  await db.exec(
    "update platform_visits set day=day-8,last_seen=last_seen-interval '8 days'",
  );
  assert.equal((await report(7)).daily, null);
  assert.equal((await report(30)).pages["/"], 2);
  await db.exec("update platform_visits set day=day-22");
  await add(id, "/");
  assert.equal((await report(30)).devices.Mobile, 1);
  assert.equal(
    (await db.query("select * from platform_visits")).rows.length,
    1,
  );
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(report(7), /permission denied/);
    await assert.rejects(add(id, "/"), /permission denied/);
    await assert.rejects(
      db.query("select * from platform_visits"),
      /permission denied/,
    );
  }
  await db.close();
  console.log("Visitor counts, privacy permissions, dates and cleanup passed");
}
run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
