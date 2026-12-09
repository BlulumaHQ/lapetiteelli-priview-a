import { Link, useLocation } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Facebook, Instagram, Menu, MessageCircle, Music2, X } from "lucide-react";
import * as React from "react";

const logoImage = "/la-petite-elli-logo.svg";
import { CartButton, CartDrawer } from "@/components/cart";
import { Button } from "@/components/ui/button";
import { CartProvider } from "@/lib/cart";
import { cn } from "@/lib/utils";

export const siteMeta = {
  title: "la petite.elli | Small-Batch Specialty Coffee Beans, Vancouver",
  description: "la petite.elli is a Vancouver boutique coffee brand. Eight small-batch specialty coffee blends and single origins, from bright morning roasts to deep evening cups.",
  lineUrl: "https://line.me/",
  instagramUrl: "https://instagram.com/lapetiteelli",
  facebookUrl: "#",
  tiktokUrl: "#",
  xiaohongshuUrl: "#",
};

const navItems = [
  { label: "Home", to: "/" as const },
  { label: "Shop", to: "/collection" as const },
  { label: "About", to: "/about" as const },
  { label: "Journal", to: "/journal" as const },
];

export function SEO(_props: { title?: string; description?: string }) {
  // Page <head> tags are set per route via src/lib/seo.ts (route head()).
  return null;
}

export function Logo({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizeClasses = {
    sm: "w-[120px]",
    md: "w-[148px]",
    lg: "w-[190px]",
  };

  return (
    <img
      src={logoImage}
      alt="La Petite Elli Boutique wordmark"
      className={cn("h-auto object-contain", sizeClasses[size], className)}
      width={600}
      height={251}
      loading="eager"
    />
  );
}

export function EditorialReveal({
  children,
  className,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  style?: React.CSSProperties;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // During SSR and the first client render, render a plain visible div so the
  // initial paint matches the final layout — no flash of empty/shifted sections.
  if (!mounted || prefersReducedMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: "easeOut", delay }}
    >
      {children}
    </motion.div>
  );
}

export function HeroReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const prefersReducedMotion = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Render content visible in SSR + first render — avoids hero blanking out
  // before JS hydrates.
  if (!mounted || prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.1,
          },
        },
      }}
    >
      {React.Children.map(children, (child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: { opacity: 1, y: 0 },
          }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="eyebrow-label">{children}</p>;
}

function PageLoader() {
  const [hidden, setHidden] = React.useState(false);
  const [gone, setGone] = React.useState(false);

  React.useEffect(() => {
    const t = setTimeout(() => setHidden(true), 650);
    return () => clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (!hidden) return;
    const t = setTimeout(() => setGone(true), 600);
    return () => clearTimeout(t);
  }, [hidden]);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-background transition-opacity duration-500",
        hidden ? "opacity-0" : "opacity-100",
      )}
    >
      <div className="flex flex-col items-center gap-6">
        <Logo size="md" className="w-[200px] origin-center animate-[pageLoaderBreath_2s_ease-in-out_infinite] md:w-[240px]" />
      </div>
      <style>{`@keyframes pageLoaderBreath{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}`}</style>
    </div>
  );
}

export function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="min-h-screen bg-background text-ink-body">
        <PageLoader />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}

function SiteHeader() {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-transparent transition-colors duration-500",
          isScrolled ? "border-border bg-background/88 backdrop-blur-sm" : "bg-transparent",
        )}
      >
        <div className="container-editorial grid h-20 grid-cols-[auto_1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} label={item.label} />
            ))}
          </div>

          <div className="h-10 w-10 lg:hidden" aria-hidden="true" />

          <Link to="/" className="justify-self-center text-center">
            <Logo size="md" className="w-[220px] md:w-[280px]" />
          </Link>

          <div className="flex items-center justify-end gap-2 lg:gap-3">
            <Link
              to="/collection"
              className="hidden items-center border border-border bg-background/70 px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-ink-primary md:inline-flex"
            >
              Explore Flavors
            </Link>
            <CartButton />
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center border border-border bg-background/70 text-ink-primary"
              aria-label="Open site menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-50 bg-background"
          >
            <div className="container-editorial flex min-h-screen flex-col py-8">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center border border-border text-ink-primary"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
                <Logo size="sm" className="w-[180px]" />
                <div className="h-10 w-10" aria-hidden="true" />
              </div>

              <nav className="mt-16 flex flex-1 flex-col justify-center gap-8">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="font-serif text-5xl font-light text-ink-primary"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link to="/collection" className="font-serif text-3xl font-light text-ink-body">
                  Explore Flavors
                </Link>
              </nav>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function NavLink({ to, label }: { to: "/" | "/collection" | "/about" | "/journal"; label: string }) {
  return (
    <Link
      to={to}
      activeProps={{ className: "text-ink-primary opacity-100" }}
      className="text-[11px] uppercase tracking-[0.16em] text-ink-primary/68 hover:text-ink-primary"
    >
      {label}
    </Link>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  const external = !to.startsWith("/") && !to.startsWith("mailto:");

  return (
    <a href={to} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} className="editorial-link text-sm text-ink-body">
      {children}
    </a>
  );
}

function SiteFooter() {
  const socialLinks = [
    { label: "Instagram", href: siteMeta.instagramUrl, icon: Instagram },
    { label: "Facebook", href: siteMeta.facebookUrl, icon: Facebook },
    { label: "TikTok", href: siteMeta.tiktokUrl, icon: Music2 },
    { label: "LINE", href: siteMeta.lineUrl, icon: MessageCircle },
  ].filter(({ href }) => href && href !== "#" && href !== "https://line.me/");

  return (
    <footer className="bg-cream-soft text-ink-body">
      <div className="container-editorial py-20 md:py-24">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.9fr)_minmax(0,1.05fr)] lg:gap-20">
          {/* Left — brand */}
          <div className="space-y-5">
            <Logo size="sm" className="w-[200px] md:w-[240px]" />
            <p className="max-w-[360px] font-serif text-xl font-light italic leading-[1.45] text-ink-primary md:text-2xl">
              A boutique of quiet objects for the slow hours.
            </p>
            <p className="max-w-[340px] text-sm leading-7 text-ink-muted">
              Coffee, tea, and curated lifestyle pieces — gathered slowly, season by season.
            </p>
          </div>

          {/* Center — navigation */}
          <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-2">
            <div className="space-y-4">
              <p className="eyebrow-label text-ink-primary">Boutique</p>
              <div className="flex flex-col gap-2.5">
                <FooterLink to="/collection">Shop</FooterLink>
                <FooterLink to="/journal">Journal</FooterLink>
                <FooterLink to="/about">About</FooterLink>
                <FooterLink to="mailto:hello@lapetiteelli.com">Contact</FooterLink>
                <FooterLink to="/shipping-returns">Shipping &amp; Returns</FooterLink>
                <FooterLink to="/privacy">Privacy</FooterLink>
              </div>
            </div>
            <div className="space-y-4">
              <p className="eyebrow-label text-ink-primary">Elsewhere</p>
              <div className="flex flex-col gap-2.5">
                {socialLinks.map(({ label, href }) => (
                  <FooterLink key={label} to={href}>{label}</FooterLink>
                ))}
              </div>
            </div>
          </div>

          {/* Right — newsletter */}
          <div className="space-y-5">
            <p className="eyebrow-label text-ink-primary">The Letter</p>
            <p className="max-w-[360px] text-sm leading-7 text-ink-body">
              A short, infrequent note on new arrivals, seasonal stories, and the quiet things we are gathering.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-6 text-xs uppercase tracking-[0.16em] text-ink-muted md:flex-row md:items-center md:justify-between">
          <p>© 2026 la petite.elli — all quiet rights reserved. | Web Design by{" "}<a href="https://bluluma.com" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:opacity-80">Bluluma Design</a></p>
          <div className="flex items-center gap-5">
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-ink-primary">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

function NewsletterForm() {
  const [status, setStatus] = React.useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("sending");
    try {
      const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
      const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return <p className="max-w-[400px] font-serif text-xl font-light italic text-ink-primary">Thank you — you're on the list.</p>;
  }

  return (
    <form
      name="newsletter"
      method="POST"
      data-netlify="true"
      netlify-honeypot="company"
      onSubmit={onSubmit}
      className="w-full max-w-[400px]"
    >
      <input type="hidden" name="form-name" value="newsletter" />
      <p className="hidden" aria-hidden="true">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <div className="flex items-center border-b border-ink-primary/30 pb-2">
        <input
          type="email"
          name="email"
          required
          placeholder="your@email.com"
          aria-label="Email address"
          autoComplete="email"
          className="w-full bg-transparent py-2 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="shrink-0 px-2 text-[11px] uppercase tracking-[0.2em] text-ink-primary hover:opacity-70 disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      {status === "error" ? (
        <p role="alert" className="mt-2 text-xs text-[#8a3b2e]">
          Something went wrong. Please try again, or email hello@lapetiteelli.com.
        </p>
      ) : null}
    </form>
  );
}

export function OrderButton({ children = "Order via LINE", className }: { children?: React.ReactNode; className?: string }) {
  return (
    <Button variant="editorialGhost" size="editorial" className={className} asChild>
      <a href={siteMeta.lineUrl} target="_blank" rel="noreferrer">
        {children}
      </a>
    </Button>
  );
}

export function LineNote() {
  return <span>{/* TODO: replace with actual LINE group URL */}</span>;
}
