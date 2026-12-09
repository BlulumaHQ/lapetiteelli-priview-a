/**
 * Shop settings shared by the website (cart) and the Netlify functions (Stripe Checkout).
 * Change prices / shipping here — both sides update together.
 */

export const CURRENCY = "cad";
export const PRICE_CENTS = 2899; // $28.99 CAD per 340g bag
export const MAX_QTY_PER_ITEM = 20;

/** Packed weight of one 340g bag incl. valve bag + label (kg). */
export const BAG_PACKED_KG = 0.37;

/**
 * Boxes used for shipping (outer dimensions in cm, empty box + filler weight in kg).
 * Canada Post bills the greater of actual weight and volumetric weight (L x W x H / 6000).
 */
export const BOXES = [
  { maxBags: 1, name: "Small box 23x15x10", l: 23, w: 15, h: 10, emptyKg: 0.08 },
  { maxBags: 2, name: "Box 25x18x12", l: 25, w: 18, h: 12, emptyKg: 0.12 },
  { maxBags: 4, name: "Box 30x23x15", l: 30, w: 23, h: 15, emptyKg: 0.2 },
  { maxBags: 8, name: "Box 40x30x20", l: 40, w: 30, h: 20, emptyKg: 0.35 },
] as const;

/** Flat-rate fallback (used until Canada Post live rates are switched on). Amounts in cents. */
export const FLAT_SHIPPING = [
  { maxBags: 1, cents: 1200 },
  { maxBags: 2, cents: 1500 },
  { maxBags: 4, cents: 1800 },
  { maxBags: Infinity, cents: 2400 },
] as const;

/** Free standard shipping when the coffee subtotal reaches this amount (cents). Set to 0 to disable. */
export const FREE_SHIPPING_THRESHOLD_CENTS = 10000;

/** Optional local pickup in Vancouver. Turn on once a pickup spot is confirmed. */
export const LOCAL_PICKUP = { enabled: false, label: "Local pickup — Vancouver (we'll email pickup details)" };

export function packageFor(bags: number) {
  const box = BOXES.find((b) => bags <= b.maxBags) ?? BOXES[BOXES.length - 1];
  const actualKg = bags * BAG_PACKED_KG + box.emptyKg;
  const volumetricKg = (box.l * box.w * box.h) / 6000;
  return {
    box,
    actualKg: round2(actualKg),
    billedKg: round2(Math.max(actualKg, volumetricKg)),
  };
}

export function flatShippingCents(bags: number, subtotalCents: number) {
  if (FREE_SHIPPING_THRESHOLD_CENTS > 0 && subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) return 0;
  return (FLAT_SHIPPING.find((r) => bags <= r.maxBags) ?? FLAT_SHIPPING[FLAT_SHIPPING.length - 1]).cents;
}

export function formatCad(cents: number) {
  return `$${(cents / 100).toFixed(2)} CAD`;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
