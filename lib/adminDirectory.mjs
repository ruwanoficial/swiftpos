export function shopRecord(row, now) {
  const sub =
    (Array.isArray(row.subscriptions)
      ? row.subscriptions[0]
      : row.subscriptions) || {};
  const { subscriptions, ...shop } = row;
  const trial = sub.plan === "trial";
  const ends = trial ? sub.trial_ends_at : sub.current_period_end;
  const active = sub.status === "active";
  const status =
    trial && active && Date.parse(ends) <= now
      ? "expired"
      : sub.status || "unassigned";
  return {
    ...shop,
    plan: sub.plan || "unassigned",
    status,
    ends,
    price: Number(sub.monthly_price || 0),
    paid: active && !trial && !!sub.plan,
    trial: trial && status === "active",
  };
}
export function dateLabel(date) {
  return date
    ? new Date(date).toLocaleDateString("en-GB", {
        timeZone: "Asia/Colombo",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
}
export function rupees(value) {
  return "Rs. " + value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
export function matches(row, group) {
  switch (group) {
    case "paid":
      return row.paid;
    case "trials":
      return row.trial;
    case "online":
      return row.storefront_enabled;
    case "active":
      return row.is_active;
    case "inactive":
      return !row.is_active;
    case "unassigned":
      return !row.shops;
    default:
      return true;
  }
}
