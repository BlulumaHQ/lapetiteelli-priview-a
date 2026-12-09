import { createFileRoute } from "@tanstack/react-router";

import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: "Privacy Policy | la petite.elli",
      description: "How la petite.elli collects, uses and protects your personal information when you shop with us.",
      path: "/privacy",
    }),
  component: Privacy,
});

function Privacy() {
  return (
    <section className="section-space bg-background">
      <article className="container-editorial mx-auto max-w-[760px] space-y-8 text-base leading-[1.9] text-ink-body">
        <header className="space-y-3">
          <p className="eyebrow-label">Customer care</p>
          <h1 className="font-serif text-5xl font-light text-ink-primary md:text-6xl">Privacy Policy</h1>
          <p className="text-sm text-ink-muted">Last updated December 2026</p>
        </header>
        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">What we collect</h2>
          <p>
            When you place an order we collect your name, email, phone number and shipping address so we can deliver your coffee and
            contact you about your order. If you join The Letter, we keep your email address to send occasional updates.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Payments</h2>
          <p>
            Payments are processed securely by Stripe. Your card details go directly to Stripe and are never stored on our website or
            seen by us.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Who we share it with</h2>
          <p>
            Only with the services needed to fulfil your order: Stripe (payment), Canada Post (delivery) and our email provider. We
            never sell your information.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="font-serif text-3xl font-light text-ink-primary">Your choices</h2>
          <p>
            You can unsubscribe from The Letter at any time, or ask us to access, correct or delete your information by emailing{" "}
            <a className="underline underline-offset-2" href="mailto:hello@lapetiteelli.com">
              hello@lapetiteelli.com
            </a>
            .
          </p>
        </section>
      </article>
    </section>
  );
}
