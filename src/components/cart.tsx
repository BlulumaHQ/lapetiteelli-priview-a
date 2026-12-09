import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { coffees } from "@/data/coffees";
import { useCart } from "@/lib/cart";
import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  MAX_QTY_PER_ITEM,
  PRICE_CENTS,
  flatShippingCents,
  formatCad,
} from "@/lib/shop-config";
import { cn } from "@/lib/utils";

/** Header bag icon with item count. */
export function CartButton({ className }: { className?: string }) {
  const { count, setOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center border border-border bg-background/70 text-ink-primary",
        className,
      )}
      aria-label={count ? `Open bag, ${count} item${count > 1 ? "s" : ""}` : "Open bag"}
    >
      <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
      {count > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink-primary px-1 text-[10px] font-medium leading-none text-background">
          {count}
        </span>
      ) : null}
    </button>
  );
}

/** Quantity stepper + "Add to bag" used on product cards and product pages. */
export function AddToCart({
  slug,
  variant = "ghost",
  compact = false,
  className,
}: {
  slug: string;
  variant?: "primary" | "ghost";
  /** Product grid: single full-width button, no stepper (price is shown on the card). */
  compact?: boolean;
  className?: string;
}) {
  const { add } = useCart();
  const [qty, setQty] = React.useState(1);
  if (compact) {
    return (
      <Button
        type="button"
        variant={variant === "primary" ? "editorialPrimary" : "editorialGhost"}
        size="editorial"
        className={cn("w-full min-w-0 px-3", className)}
        onClick={() => add(slug, 1)}
      >
        Add to bag
      </Button>
    );
  }
  return (
    <div className={cn("flex w-full items-stretch gap-2", className)}>
      <QtyStepper value={qty} onChange={setQty} min={1} label="Quantity" />
      <Button
        type="button"
        variant={variant === "primary" ? "editorialPrimary" : "editorialGhost"}
        size="editorial"
        className="flex-1"
        onClick={() => {
          add(slug, qty);
          setQty(1);
        }}
      >
        Add to bag · {formatCad(PRICE_CENTS * qty).replace(" CAD", "")}
      </Button>
    </div>
  );
}

function QtyStepper({ value, onChange, min = 0, label }: { value: number; onChange: (n: number) => void; min?: number; label: string }) {
  return (
    <div className="flex items-center border border-border" role="group" aria-label={label}>
      <button
        type="button"
        className="flex h-full w-9 items-center justify-center text-ink-primary disabled:opacity-30"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-7 text-center text-sm tabular-nums text-ink-primary" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="flex h-full w-9 items-center justify-center text-ink-primary disabled:opacity-30"
        onClick={() => onChange(Math.min(MAX_QTY_PER_ITEM, value + 1))}
        disabled={value >= MAX_QTY_PER_ITEM}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

type QuoteOption = { id: string; label: string; cents: number };

/** Slide-out bag with shipping estimate and Stripe Checkout. */
export function CartDrawer() {
  const { items, count, subtotalCents, open, setOpen, setQty, remove } = useCart();
  const [postal, setPostal] = React.useState("");
  const [quote, setQuote] = React.useState<{ live: boolean; options: QuoteOption[] } | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const flatCents = flatShippingCents(count, subtotalCents);
  const remainingForFree = FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents;
  const shippingCents = quote?.options[0]?.cents ?? flatCents;

  React.useEffect(() => setQuote(null), [count]);

  async function estimate(e: React.FormEvent) {
    e.preventDefault();
    if (!postal.trim()) return;
    try {
      const res = await fetch(`/api/shipping-quote?bags=${count}&postal=${encodeURIComponent(postal)}`);
      if (res.ok) setQuote(await res.json());
    } catch {
      /* keep flat estimate */
    }
  }

  async function checkout() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, postalCode: postal }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(
        data.notConfigured
          ? "Online checkout opens very soon. In the meantime, email hello@lapetiteelli.com and we'll take your order."
          : data.error || "We couldn't start checkout. Please try again.",
      );
    } catch {
      setError("We couldn't reach checkout. Please check your connection and try again.");
    }
    setLoading(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-l border-border bg-background p-0 sm:max-w-[440px] [&>button]:hidden">
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <SheetTitle className="font-serif text-3xl font-light text-ink-primary">Your Bag</SheetTitle>
            <SheetDescription className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
              {count ? `${count} bag${count > 1 ? "s" : ""} · 340g each` : "Nothing here yet"}
            </SheetDescription>
          </div>
          <button type="button" onClick={() => setOpen(false)} className="p-2 text-ink-primary" aria-label="Close bag">
            <X className="h-5 w-5" />
          </button>
        </div>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
            <p className="font-serif text-2xl font-light italic text-ink-body">A quiet bag, waiting for its first cup.</p>
            <Button variant="editorialGhost" size="editorial" asChild>
              <a href="/collection/" onClick={() => setOpen(false)}>
                Explore Flavors
              </a>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-border overflow-y-auto px-6">
              {items.map((item) => {
                const coffee = coffees.find((c) => c.slug === item.slug);
                if (!coffee) return null;
                return (
                  <li key={item.slug} className="flex gap-4 py-5">
                    <img src={`/products/${coffee.slug}.jpg`} alt={`${coffee.nameEn} coffee bag`} className="h-24 w-[68px] bg-surface object-contain" loading="lazy" />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-serif text-xl font-light leading-tight text-ink-primary">{coffee.nameEn}</p>
                          <p className="text-xs text-ink-muted">
                            {coffee.nameZh} · {coffee.weight}
                          </p>
                        </div>
                        <button type="button" onClick={() => remove(item.slug)} className="text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink-primary">
                          Remove
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-9">
                          <QtyStepper value={item.qty} onChange={(n) => setQty(item.slug, n)} min={1} label={`${coffee.nameEn} quantity`} />
                        </div>
                        <p className="text-sm tabular-nums text-ink-primary">{formatCad(item.qty * PRICE_CENTS).replace(" CAD", "")}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-4 border-t border-border bg-surface px-6 py-5">
              {FREE_SHIPPING_THRESHOLD_CENTS > 0 ? (
                <p className="text-xs leading-5 text-ink-body">
                  {remainingForFree > 0
                    ? `Add ${formatCad(remainingForFree).replace(" CAD", "")} more for free shipping across Canada.`
                    : "Your order ships free across Canada."}
                </p>
              ) : null}

              <form onSubmit={estimate} className="flex items-center gap-2">
                <label htmlFor="cart-postal" className="sr-only">
                  Postal code for shipping estimate
                </label>
                <input
                  id="cart-postal"
                  value={postal}
                  onChange={(e) => setPostal(e.target.value.toUpperCase())}
                  placeholder="Postal code (optional)"
                  autoComplete="postal-code"
                  maxLength={7}
                  className="w-full border-b border-ink-primary/30 bg-transparent py-1.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
                />
                <button type="submit" className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-ink-primary hover:opacity-70">
                  Estimate
                </button>
              </form>

              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-body">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatCad(subtotalCents)}</dd>
                </div>
                <div className="flex justify-between text-ink-body">
                  <dt>Shipping{quote?.live ? "" : " (Canada Post)"}</dt>
                  <dd className="tabular-nums">{shippingCents === 0 ? "Free" : `from ${formatCad(shippingCents)}`}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-medium text-ink-primary">
                  <dt>Estimated total</dt>
                  <dd className="tabular-nums">{formatCad(subtotalCents + shippingCents)}</dd>
                </div>
              </dl>

              {error ? (
                <p role="alert" className="text-xs leading-5 text-[#8a3b2e]">
                  {error}
                </p>
              ) : null}

              <Button type="button" variant="editorialPrimary" size="editorial" className="w-full" onClick={checkout} disabled={loading}>
                {loading ? "Opening secure checkout…" : "Checkout"}
              </Button>
              <p className="text-center text-[11px] leading-5 text-ink-muted">
                Secure payment by Stripe · Ships within Canada ·{" "}
                <a href="/shipping-returns/" className="underline underline-offset-2">
                  Shipping &amp; returns
                </a>
              </p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
