import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail, platformUrl } from "./send";
import { message } from "./templates/message.mjs";
import { baseUrl } from "@/components/storefront/newline/shopUrl";

export function later(fn) {
  if (!process.env.RESEND_API_KEY && !process.env.TELEGRAM_BOT_TOKEN) return;
  after(async () => {
    try {
      await fn();
    } catch {
      console.error("[notifications] Delivery failed");
    }
  });
}
async function mail(to, content, key) {
  if (to && process.env.RESEND_API_KEY)
    await sendEmail({ to, ...message(content), key });
}
export async function platformAlert(title, body, path, key) {
  const url = platformUrl + path;
  const to =
    process.env.ALERT_EMAIL?.trim() || process.env.SUPER_ADMIN_EMAIL?.trim();
  await mail(to, { title, body, url, label: "Open admin panel" }, key);
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat_id = process.env.TELEGRAM_CHAT_ID;
  if (token && chat_id) {
    const res = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id,
          text: [title, body, url].join("\n"),
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!res.ok)
      console.error("[notifications] Telegram declined alert", res.status);
  }
}
async function store(id) {
  const db = createAdminClient();
  const { data: s } = await db
    .from("shops")
    .select("id,name,slug,phone,storefront_custom_domain")
    .eq("id", id)
    .single();
  if (!s) return null;
  const { data: owner } = await db
    .from("users")
    .select("email")
    .eq("shop_id", id)
    .eq("role", "owner")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();
  return { ...s, owner: owner?.email };
}
export function domainNotice(row) {
  later(async () => {
    const shop = await store(row.shop_id);
    if (!shop) return;
    const key = "domain-" + row.id + "-" + row.revision;
    const title = {
      requested: "New DNS setup request",
      checking: "DNS verification requested",
      published: "Your DNS records are ready",
      connected: "Your domain is connected",
      confirmed: "Domain setup in progress",
    }[row.status];
    if (!title) return;
    if (["requested", "checking"].includes(row.status))
      return platformAlert(
        title,
        shop.name + " · " + row.domain,
        "/admin/domains",
        key,
      );
    await mail(
      shop.owner,
      {
        title,
        body:
          row.domain +
          " · " +
          (row.status === "published"
            ? "Copy the records into your domain provider’s DNS panel, then request verification."
            : "Check the domain status in your storefront settings."),
        url: platformUrl + "/settings?tab=storefront",
        label: "View storefront settings",
      },
      key,
    );
  });
}
export function billingNotice(shopId, plan, status, key) {
  later(async () => {
    const shop = await store(shopId);
    if (!shop) return;
    const title = "Subscription payment " + status;
    if (status === "submitted")
      await platformAlert(
        title,
        shop.name + " · " + plan,
        "/admin/billing",
        key + "-admin",
      );
    await mail(
      shop.owner,
      {
        title,
        body:
          shop.name +
          " · " +
          plan +
          ". " +
          (status === "submitted"
            ? "Your payment is awaiting review."
            : status === "rejected"
              ? "Check the review notes before submitting again."
              : "Your payment was recorded. Check your new subscription date."),
        url: platformUrl + "/settings?tab=billing",
        label: "View billing",
      },
      key,
    );
  });
}
export function shopNotice(shopId, event, ref) {
  later(async () => {
    const shop = await store(shopId);
    if (!shop) return;
    const db = createAdminClient();
    const orderUrl = platformUrl + "/online-orders";
    if (event === "registered")
      return mail(
        shop.owner,
        {
          title: "New customer registration",
          body: "A customer confirmed an account at " + shop.name + ".",
          url: baseUrl(shop),
          label: "View shop",
        },
        "buyer-" + shopId + "-" + ref,
      );
    if (event === "enquiry")
      return mail(
        shop.owner,
        {
          title: "New website enquiry",
          body:
            "A customer contacted " +
            shop.name +
            ". Open the inbox to read and respond.",
          url: orderUrl,
          label: "Open inbox",
        },
        "enquiry-" + ref,
      );
    const pickup = event === "pickup";
    const query = pickup
      ? db.from("market_pickups").select("id,buyer,status,slot").eq("id", ref)
      : db
          .from("storefront_orders")
          .select(
            "id,buyer_id,order_number,status,payment_status,total,tracking_number",
          )
          .eq("order_number", ref);
    const { data: row } = await query.eq("shop_id", shopId).single();
    if (!row) return;
    const id = pickup ? row.buyer : row.buyer_id;
    const number = pickup ? row.id.slice(0, 8) : row.order_number;
    const key = [event, row.id, row.status, row.payment_status].join("-");
    if (event === "new" && row.status !== "pending") return;
    const title = pickup
      ? "Pickup " + row.status
      : event === "new"
        ? "Order received"
        : event === "slip"
          ? "Payment receipt submitted"
          : "Order update";
    const rows = [
      ["Reference", number],
      ["Status", row.status],
      ["Payment", row.payment_status],
      [
        "Order total",
        pickup ? null : "LKR " + Number(row.total).toLocaleString("en-LK"),
      ],
      ["Tracking", row.tracking_number],
      [
        "Pickup",
        row.slot
          ? new Date(row.slot).toLocaleString("en-GB", {
              timeZone: "Asia/Colombo",
            })
          : null,
      ],
    ];
    if (
      event === "new" ||
      event === "slip" ||
      (pickup && row.status === "requested")
    )
      await mail(
        shop.owner,
        {
          title,
          body: "A customer update is waiting at " + shop.name + ".",
          rows,
          url: orderUrl,
          label: "Review online orders",
        },
        key + "-owner",
      );
    if (event === "new" && process.env.ALERT_SHOP_ORDERS !== "false")
      await platformAlert(
        "New online order",
        shop.name + " received an online order.",
        "/admin/shops",
        "purchase-" + row.id,
      );
    if (!id) return;
    const { data } = await db.auth.admin.getUserById(id);
    if (!data?.user?.email_confirmed_at) return;
    await mail(
      data.user.email,
      {
        brand: shop.name,
        section:"Order update",
        title,
        body:
          event === "new"
            ? "Your order is on hold. Open your account for bank transfer details and upload your payment receipt."
            : event === "slip"
              ? "Your receipt is awaiting review. The shop will verify your payment."
              : "Open your account for the latest details.",
        rows,
        url: baseUrl(shop) + "/account",
        label: "View my account",
        footer: [shop.name, shop.phone, "Powered by Ceylonra"]
          .filter(Boolean)
          .join(" · "),
      },
      key + "-buyer",
    );
  });
}
