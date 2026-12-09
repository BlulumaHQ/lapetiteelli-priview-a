import { createFileRoute } from "@tanstack/react-router";

import { pageHead } from "@/lib/seo";
import { FREE_SHIPPING_THRESHOLD_CENTS, formatCad } from "@/lib/shop-config";

export const Route = createFileRoute("/shipping-returns")({
  head: () =>
    pageHead({
      title: "Shipping & Returns | la petite.elli",
      description: "How la petite.elli ships coffee across Canada with Canada Post, delivery times, shipping costs and our returns policy.",
      path: "/shipping-returns",
    }),
  component: ShippingReturns,
});

function ShippingReturns() {
  return (
    <section className="section-space bg-background">
      <article className="container-editorial mx-auto max-w-[760px] space-y-8 text-base leading-[1.9] text-ink-body">
        <header className="space-y-3">
          <p className="eyebrow-label">Customer care</p>
          <h1 className="font-serif text-5xl font-light text-ink-primary md:text-6xl">Shipping &amp; Returns</h1>
        </header>

        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Where we ship</h2>
          <p>We ship to addresses across Canada with Canada Post. Every parcel is tracked.</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">When your order leaves</h2>
          <p>
            Orders are packed and handed to Canada Post within 1–2 business days. Delivery usually takes 2–4 business days within British
            Columbia and 5–9 business days to the rest of Canada. You'll receive a tracking number by email once your parcel ships.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Shipping costs</h2>
          <p>
            Shipping is calculated at checkout based on the number of bags.
            {FREE_SHIPPING_THRESHOLD_CENTS > 0 ? ` Orders of ${formatCad(FREE_SHIPPING_THRESHOLD_CENTS)} or more ship free.` : ""}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Returns</h2>
          <p>
            Because coffee is a food product, we can't accept returns of opened bags. If your order arrives damaged, or we sent the
            wrong coffee, email us within 14 days of delivery at{" "}
            <a className="underline underline-offset-2" href="mailto:hello@lapetiteelli.com">
              hello@lapetiteelli.com
            </a>{" "}
            with a photo and your order details, and we'll send a replacement or refund you in full.
          </p>
          <p>If a parcel is lost in transit, contact us and we'll work with Canada Post to make it right.</p>
        </section>
      </article>
    </section>
  );
}
