// All ranges use the merchant's calendar and an exclusive next-day boundary.
export function calendar(timeZone = "Asia/Colombo") {
  const fmt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: timeZone || "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const local = (t) => fmt.format(new Date(t)).replace(" ", "T");
  const day = (t) => local(t).slice(0, 10);
  function midnight(date) {
    const target = Date.parse(date + "T00:00:00Z");
    let guess = target;
    for (let i = 0; i < 3; i++) {
      const diff = target - Date.parse(local(guess) + "Z");
      if (!diff) break;
      guess += diff;
    }
    return new Date(guess).toISOString();
  }
  function range(from, to) {
    const valid = (s) =>
      /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      Number.isFinite(Date.parse(s)) &&
      new Date(s).toISOString().slice(0, 10) === s;
    if (!valid(from) || !valid(to) || from > to)
      throw new RangeError("Choose a valid date range.");
    const next = new Date(Date.parse(to) + 86400000).toISOString().slice(0, 10);
    return { start: midnight(from), end: midnight(next) };
  }
  return { day, range, local };
}

export async function readPages(query) {
  const rows = [],
    limit = 500;
  query.order("id");
  for (;;) {
    const { data, error } = await query.range(
      rows.length,
      rows.length + limit - 1,
    );
    if (error) throw error;
    if (!Array.isArray(data)) throw Error("Missing query result");
    rows.push(...data);
    if (data.length < limit) return rows;
  }
}

export async function orderRows(db, shopId, fields, range) {
  if (!shopId) throw Error("No shop assigned");
  const q = db
    .from("orders")
    .select("id,created_at,completed_at,refund_amount," + fields)
    .eq("shop_id", shopId);
  if (range) {
    const { start, end } = range;
    q.in("status", ["completed", "partially_refunded"]).or(
      "and(completed_at.gte." +
        start +
        ",completed_at.lt." +
        end +
        "),and(completed_at.is.null,created_at.gte." +
        start +
        ",created_at.lt." +
        end +
        ")",
    );
  }
  const rows = await readPages(
    q.order("completed_at", { ascending: false, nullsFirst: false }),
  );
  for (const row of rows) {
    row.completed_at ??= row.created_at;
    if (range) row.total = Number(row.total) - Number(row.refund_amount ?? 0);
  }
  return rows.sort(
    (a, b) => Date.parse(b.completed_at) - Date.parse(a.completed_at),
  );
}

export async function reportContext(db, userId, params) {
  const { data, error } = await db
    .from("users")
    .select("shop_id,shops(timezone)")
    .eq("id", userId)
    .single();
  if (error || !data?.shop_id) throw Error("Shop unavailable");
  const clock = calendar(data.shops?.timezone);
  const from = params.get("from") ?? clock.day(Date.now() - 29 * 86400000);
  const to = params.get("to") ?? clock.day(Date.now());
  return {
    shopId: data.shop_id,
    clock,
    from,
    to,
    range: clock.range(from, to),
  };
}

export async function receiptShop(db, id) {
  const { data, error } = await db
    .from("shops")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw error;
  const {data:ctx}=await db.rpc("branch_context");
  const branch=ctx?.locations?.find(l=>l.id===ctx.active);
  if(branch){
    if(!branch.is_default)data.name+=" · "+branch.name;
    if(branch.address){data.address_line1=branch.address;data.city=""}
    if(branch.phone)data.phone=branch.phone;
  }
  // Receipt options vary by schema version. Only send printable fields to the browser.
  const fields = [
    "name",
    "phone",
    "address_line1",
    "city",
    "logo_url",
    "tax_name",
    "tax_rate",
    "timezone",
    "receipt_header",
    "receipt_footer",
    "receipt_show_logo",
    "receipt_show_cashier",
    "receipt_show_order_number",
    "receipt_show_tax",
  ];
  return { ...Object.fromEntries(fields.map((k) => [k, data[k]])), pos_settings: { receipt_logo_mm: data.pos_settings?.receipt_logo_mm } };
}

export async function soldItems(db, shopId, sales, fields) {
  const items = [];
  for (let i = 0; i < sales.length; i += 80) {
    const batch = await readPages(
      db
        .from("order_items")
        .select(
          "order_id,quantity,refunded_quantity,cost_price,total," + fields,
        )
        .eq("shop_id", shopId)
        .in(
          "order_id",
          sales.slice(i, i + 80).map((o) => o.id),
        ),
    );
    for (const row of batch) {
      const quantity = row.quantity - (row.refunded_quantity ?? 0);
      if (quantity > 0)
        items.push({
          ...row,
          quantity,
          total: (row.total * quantity) / row.quantity,
        });
    }
  }
  return items;
}
