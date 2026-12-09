import type { Config } from "@netlify/functions";

import { stripe, verifyStripeSignature } from "../lib/stripe";

const env = (k: string) => Netlify.env.get(k) ?? "";

/**
 * Stripe → POST /api/stripe-webhook (event: checkout.session.completed).
 * Emails the shop an order summary so it can be packed. Customers get Stripe's own receipt.
 */
export default async (req: Request) => {
  const payload = await req.text();
  const ok = await verifyStripeSignature(payload, req.headers.get("stripe-signature"), env("STRIPE_WEBHOOK_SECRET"));
  if (!ok) return new Response("Invalid signature", { status: 400 });

  const event = JSON.parse(payload);
  if (event.type !== "checkout.session.completed") return new Response("ignored", { status: 200 });

  const session = event.data.object;
  if (session.payment_status !== "paid") return new Response("not paid yet", { status: 200 });

  try {
    const items = await stripe<{ data: { description: string; quantity: number; amount_total: number }[] }>(
      "GET",
      `/checkout/sessions/${session.id}/line_items`,
      { limit: 100 },
    );
    await notifyShop(session, items.data);
  } catch (err) {
    console.error("order notification failed", err);
    // Still 200 so Stripe doesn't retry forever; the order is safe in the Stripe dashboard.
  }
  return new Response("ok", { status: 200 });
};

async function notifyShop(session: any, items: { description: string; quantity: number; amount_total: number }[]) {
  const to = env("ORDER_NOTIFY_EMAIL");
  const key = env("RESEND_API_KEY");
  if (!to || !key) {
    console.log("New order (email not configured):", session.id);
    return;
  }
  const money = (c: number) => `$${(c / 100).toFixed(2)}`;
  const ship = session.collected_information?.shipping_details ?? session.shipping_details ?? {};
  const a = ship.address ?? {};
  const shipping = session.shipping_cost?.amount_total ?? 0;
  const esc = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

  const html = `
  <h2 style="font-family:Georgia,serif">New order — ${money(session.amount_total)}</h2>
  <table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">
    ${items.map((i) => `<tr><td>${esc(i.description)}</td><td>× ${i.quantity}</td><td align="right">${money(i.amount_total)}</td></tr>`).join("")}
    <tr><td>Shipping</td><td></td><td align="right">${money(shipping)}</td></tr>
    <tr><td><b>Total</b></td><td></td><td align="right"><b>${money(session.amount_total)}</b></td></tr>
  </table>
  <p style="font-family:Arial,sans-serif;font-size:14px"><b>Ship to</b><br>
    ${esc(ship.name)}<br>${esc(a.line1)} ${esc(a.line2)}<br>${esc(a.city)}, ${esc(a.state)} ${esc(a.postal_code)}<br>
    ${esc(session.customer_details?.email)} · ${esc(session.customer_details?.phone)}</p>
  <p style="font-family:Arial,sans-serif;font-size:13px;color:#666">Stripe session ${esc(session.id)}</p>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("ORDER_FROM_EMAIL") || "la petite.elli <orders@lapetiteelli.com>",
      to: to.split(",").map((s) => s.trim()),
      reply_to: session.customer_details?.email || undefined,
      subject: `New order ${money(session.amount_total)} — ${ship.name ?? "la petite.elli"}`,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export const config: Config = { path: "/api/stripe-webhook" };
