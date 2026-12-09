import type { Config } from "@netlify/functions";

import { coffees } from "../../src/data/coffees";
import { CURRENCY, MAX_QTY_PER_ITEM, PRICE_CENTS } from "../../src/lib/shop-config";
import { normalizePostal, shippingOptions, toStripeShippingRate } from "../lib/shipping";
import { StripeNotConfigured, stripe } from "../lib/stripe";

type CartLine = { slug: string; qty: number };

export default async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { items?: CartLine[]; postalCode?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }

  // Never trust prices from the browser: rebuild the cart from our own product list.
  const lines = (body.items ?? [])
    .map((l) => ({ coffee: coffees.find((c) => c.slug === l?.slug), qty: Math.floor(Number(l?.qty)) }))
    .filter((l) => l.coffee && l.qty >= 1 && l.qty <= MAX_QTY_PER_ITEM);
  if (!lines.length) return json({ error: "Your bag is empty." }, 400);

  const origin = new URL(req.url).origin;
  const bags = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = bags * PRICE_CENTS;
  const postal = normalizePostal(body.postalCode);
  const options = await shippingOptions(bags, subtotal, postal);

  try {
    const session = await stripe<{ url: string; id: string }>("POST", "/checkout/sessions", {
      mode: "payment",
      locale: "auto",
      success_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/collection/?cart=open`,
      line_items: lines.map(({ coffee, qty }) => ({
        quantity: qty,
        price_data: {
          currency: CURRENCY,
          unit_amount: PRICE_CENTS,
          product_data: {
            name: `${coffee!.nameEn} ${coffee!.nameZh} — ${coffee!.weight}`,
            description: `${coffee!.type} · ${coffee!.origin} · ${coffee!.roast}`,
            images: [`${origin}/products/${coffee!.slug}.jpg`],
            metadata: { slug: coffee!.slug },
          },
        },
      })),
      shipping_address_collection: { allowed_countries: ["CA"] },
      shipping_options: options.slice(0, 5).map(toStripeShippingRate),
      phone_number_collection: { enabled: true },
      allow_promotion_codes: true,
      billing_address_collection: "auto",
      customer_creation: "always",
      custom_text: {
        shipping_address: { message: "We ship within Canada with Canada Post. Orders leave our studio in 1–2 business days." },
      },
      metadata: {
        source: "lapetiteelli.com",
        bags: String(bags),
        cart: lines.map((l) => `${l.coffee!.slug}x${l.qty}`).join(",").slice(0, 490),
        quoted_postal: postal,
      },
      payment_intent_data: { description: `la petite.elli order — ${bags} bag${bags > 1 ? "s" : ""}` },
    });
    return json({ url: session.url });
  } catch (err) {
    if (err instanceof StripeNotConfigured) return json({ error: err.message, notConfigured: true }, 503);
    console.error("checkout error", err);
    return json({ error: "We couldn't start checkout. Please try again in a moment." }, 502);
  }
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
}

export const config: Config = { path: "/api/checkout" };
