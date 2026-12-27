export function eligible(f, p) {
  return (f.overrides?.[p.id] ?? f.departments?.[p.category]) === true;
}
export function slots(f, now = Date.now()) {
  const out = [],
    local = new Date(now + 19800000);
  for (let d = 0; d < 7; d++) {
    const date = new Date(+local + d * 86400000),
      day = date.toISOString().slice(0, 10);
    if (f.closed?.includes(day)) continue;
    for (const t of (
      f.hours?.[date.getUTCDay()] ??
      (date.getUTCDay() ? "10:00, 14:00, 17:00" : "")
    )
      .split(",")
      .map((x) => x.trim())) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)) continue;
      const at = new Date(day + "T" + t + ":00+05:30");
      if (+at >= now + (f.lead ?? 60) * 60000) out.push(at.toISOString());
    }
  }
  return [...new Set(out)].sort();
}
export const when = (t) =>
  new Date(t).toLocaleString("en-GB", {
    timeZone: "Asia/Colombo",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export const active = ["requested", "accepted", "preparing", "ready"];
