import type { Config } from "@netlify/functions";

import { MAX_QTY_PER_ITEM, PRICE_CENTS } from "../../src/lib/shop-config";
import { canadaPostEnabled, normalizePostal, shippingOptions } from "../lib/shipping";

/** GET /api/shipping-quote?bags=2&postal=V6P3S8 → shipping options shown in the cart. */
export default async (req: Request) => {
  const url = new URL(req.url);
  const bags = Math.min(Math.max(Math.floor(Number(url.searchParams.get("bags"))) || 1, 1), MAX_QTY_PER_ITEM * 8);
  const postal = normalizePostal(url.searchParams.get("postal"));
  const options = await shippingOptions(bags, bags * PRICE_CENTS, postal);
  return new Response(JSON.stringify({ live: canadaPostEnabled() && Boolean(postal), options }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
};

export const config: Config = { path: "/api/shipping-quote" };
