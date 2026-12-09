import { Link, createFileRoute } from "@tanstack/react-router";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/checkout/success")({
  head: () => ({
    meta: [{ title: "Thank you | la petite.elli" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: CheckoutSuccess,
});

function CheckoutSuccess() {
  const { clear } = useCart();
  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get("session_id")) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="section-space bg-background">
      <div className="container-editorial mx-auto max-w-[640px] space-y-6 text-center">
        <p className="eyebrow-label">Order received</p>
        <h1 className="font-serif text-5xl font-light text-ink-primary md:text-6xl">Thank you.</h1>
        <p className="font-serif text-2xl font-light italic leading-snug text-ink-body">
          Your coffee is being prepared for its journey.
        </p>
        <p className="text-sm leading-7 text-ink-body">
          A receipt is on its way to your inbox. Orders leave our studio within 1–2 business days, and you'll receive a Canada Post
          tracking number once your parcel ships. Questions? Write to{" "}
          <a className="underline underline-offset-2" href="mailto:hello@lapetiteelli.com">
            hello@lapetiteelli.com
          </a>
          .
        </p>
        <Button variant="editorialGhost" size="editorial" asChild>
          <Link to="/collection">Continue exploring</Link>
        </Button>
      </div>
    </section>
  );
}
