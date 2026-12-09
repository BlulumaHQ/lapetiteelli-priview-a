import {
  CURRENCY,
  FREE_SHIPPING_THRESHOLD_CENTS,
  LOCAL_PICKUP,
  flatShippingCents,
  packageFor,
} from "../../src/lib/shop-config";

export type ShippingOption = {
  id: string;
  label: string;
  cents: number;
  minDays?: number;
  maxDays?: number;
  source: "canada-post" | "flat" | "free" | "pickup";
};

const env = (k: string) => (typeof Netlify !== "undefined" ? Netlify.env.get(k) : process.env[k]) ?? "";

export function canadaPostEnabled() {
  return Boolean(env("CANADA_POST_USERNAME") && env("CANADA_POST_PASSWORD") && env("SHIP_FROM_POSTAL"));
}

export function normalizePostal(raw: string | undefined | null) {
  const p = (raw ?? "").toUpperCase().replace(/\s+/g, "");
  return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\d[ABCEGHJ-NPRSTV-Z]\d$/.test(p) ? p : "";
}

/** Shipping options for a cart. Uses Canada Post live rates when configured + postal code given, else flat rates. */
export async function shippingOptions(bags: number, subtotalCents: number, postal?: string): Promise<ShippingOption[]> {
  const options: ShippingOption[] = [];
  const free = FREE_SHIPPING_THRESHOLD_CENTS > 0 && subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS;
  const dest = normalizePostal(postal);

  let live: ShippingOption[] = [];
  if (canadaPostEnabled() && dest) {
    try {
      live = await canadaPostQuotes(bags, dest);
    } catch (err) {
      console.error("Canada Post quote failed, using flat rates", err);
    }
  }

  if (live.length) {
    // Cheapest service becomes free above the threshold; faster services keep their price.
    live.sort((a, b) => a.cents - b.cents);
    if (free) live[0] = { ...live[0], cents: 0, label: `${live[0].label} — Free`, source: "free" };
    options.push(...live);
  } else {
    options.push({
      id: "standard",
      label: free ? "Free standard shipping — Canada Post" : "Standard shipping — Canada Post (tracked)",
      cents: flatShippingCents(bags, subtotalCents),
      minDays: 2,
      maxDays: 9,
      source: free ? "free" : "flat",
    });
  }

  if (LOCAL_PICKUP.enabled) options.push({ id: "pickup", label: LOCAL_PICKUP.label, cents: 0, source: "pickup" });
  return options;
}

/** Canada Post Rating API (REST). Docs: https://www.canadapost-postescanada.ca/information/app/drc/documentation/getrates.shtml */
async function canadaPostQuotes(bags: number, destPostal: string): Promise<ShippingOption[]> {
  const pkg = packageFor(bags);
  const customer = env("CANADA_POST_CUSTOMER_NUMBER");
  const origin = normalizePostal(env("SHIP_FROM_POSTAL"));
  const host = env("CANADA_POST_ENV") === "development" ? "ct.soa-gw.canadapost.ca" : "soa-gw.canadapost.ca";
  const services = ["DOM.RP", "DOM.EP", "DOM.XP"]; // Regular Parcel, Expedited Parcel, Xpresspost
  const markupCents = Number(env("SHIPPING_MARKUP_CENTS") || 0);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<mailing-scenario xmlns="http://www.canadapost.ca/ws/ship/rate-v4">
  ${customer ? `<customer-number>${customer}</customer-number>` : "<quote-type>counter</quote-type>"}
  <parcel-characteristics>
    <weight>${pkg.actualKg.toFixed(3)}</weight>
    <dimensions><length>${pkg.box.l}</length><width>${pkg.box.w}</width><height>${pkg.box.h}</height></dimensions>
  </parcel-characteristics>
  <services>${services.map((s) => `<service-code>${s}</service-code>`).join("")}</services>
  <origin-postal-code>${origin}</origin-postal-code>
  <destination><domestic><postal-code>${destPostal}</postal-code></domestic></destination>
</mailing-scenario>`;

  const auth = btoa(`${env("CANADA_POST_USERNAME")}:${env("CANADA_POST_PASSWORD")}`);
  const res = await fetch(`https://${host}/rs/ship/price`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: "application/vnd.cpc.ship.rate-v4+xml",
      "Content-Type": "application/vnd.cpc.ship.rate-v4+xml",
      "Accept-language": "en-CA",
    },
    body: xml,
    signal: AbortSignal.timeout(8000),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Canada Post ${res.status}: ${text.slice(0, 300)}`);

  const quotes = [...text.matchAll(/<price-quote>([\s\S]*?)<\/price-quote>/g)].map((m) => m[1]);
  const pick = (block: string, tag: string) => block.match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1] ?? "";

  return quotes
    .map((q) => {
      const code = pick(q, "service-code");
      const days = Number(pick(q, "expected-transit-time")) || undefined;
      return {
        id: code,
        label: `${pick(q, "service-name").replace(/[™®]/g, "")} — Canada Post`,
        cents: Math.round(Number(pick(q, "due")) * 100) + markupCents,
        minDays: days,
        maxDays: days ? days + 1 : undefined,
        source: "canada-post" as const,
      };
    })
    .filter((o) => o.cents > 0 && services.includes(o.id))
    // Keep it simple for customers: cheapest + fastest only.
    .sort((a, b) => a.cents - b.cents)
    .filter((o, i, arr) => i === 0 || i === arr.length - 1);
}

export function toStripeShippingRate(o: ShippingOption) {
  return {
    shipping_rate_data: {
      type: "fixed_amount",
      display_name: o.label.slice(0, 100),
      fixed_amount: { amount: o.cents, currency: CURRENCY },
      metadata: { option_id: o.id, source: o.source },
      ...(o.minDays && o.maxDays
        ? {
            delivery_estimate: {
              minimum: { unit: "business_day", value: o.minDays },
              maximum: { unit: "business_day", value: o.maxDays },
            },
          }
        : {}),
    },
  };
}
