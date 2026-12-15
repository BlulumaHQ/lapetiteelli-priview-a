// Hero 工廠 — H07 Collage Stack for la petite.elli
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { HeroStage, type HeroSlide } from "@/components/hero-stage";
import heroBags01 from "@/assets/hero-bags-01.webp";
import heroPourOver from "@/assets/hero-pour-over.jpg";
import dailyStrip from "@/assets/daily-strip.jpg";
import heroBags02 from "@/assets/hero-bags-02.webp";
import lifestyleSteamWindow from "@/assets/lifestyle-steam-window.webp";
import lifestyleCakeCup from "@/assets/lifestyle-cake-cup.webp";
import lifestyleBeansJar from "@/assets/lifestyle-beans-jar.webp";
import lifestyleCupMagazine from "@/assets/lifestyle-cup-magazine.webp";
import editorialTable from "@/assets/editorial-table.webp";

// header is sticky h-20 (80px) above the hero. Targets: phone max(440, min(560, 100svh-header-120)), tablet min(70svh,640), laptop/desktop max(460, min(80svh, 750, 100svh-header-64))
const HERO_H =
  "h-[max(440px,min(560px,calc(100svh-200px)))] md:h-[min(70svh,640px)] lg:h-[max(460px,min(80svh,750px,calc(100svh-144px)))]";

const CREAM = "#F7F1E7";
const GOLD = "#D9B98A";

const btnPrimary =
  "inline-flex h-12 items-center gap-2 border border-[#F7F1E7] bg-[#F7F1E7] px-6 text-sm uppercase tracking-[0.14em] text-[#2a211b] no-underline transition-opacity hover:opacity-90";
const btnGhost =
  "inline-flex h-12 items-center gap-2 border border-[#F7F1E7]/70 px-6 text-sm uppercase tracking-[0.14em] text-[#F7F1E7] no-underline transition-colors hover:bg-[#F7F1E7]/10";

function Copy({
  eyebrow,
  title,
  body,
  primary,
  secondary,
}: {
  eyebrow: string;
  title: ReactNode;
  body: string;
  primary: { to: string; label: string };
  secondary?: { to: string; label: string };
}) {
  return (
    <div className="container-editorial flex h-full flex-col justify-center gap-5 pb-12 md:gap-6">
      <p data-hero-in className="text-[11px] uppercase tracking-[0.24em]" style={{ color: GOLD }}>
        {eyebrow}
      </p>
      <h2
        data-hero-title
        className="max-w-[680px] font-serif text-[clamp(40px,6vw,84px)] font-light leading-[0.98] tracking-[0.005em]"
        style={{ color: CREAM }}
      >
        {title}
      </h2>
      <p data-hero-in className="max-w-[480px] font-serif text-xl font-light italic leading-[1.4] text-[#F7F1E7]/90 md:text-2xl">
        {body}
      </p>
      <div data-hero-in className="flex flex-wrap gap-3 pt-1">
        <Link to={primary.to} className={btnPrimary}>
          {primary.label} <ArrowRight className="h-4 w-4" />
        </Link>
        {secondary && (
          <Link to={secondary.to} className={btnGhost}>
            {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}

/* ---------- H07 collage: fanned photos that tilt in 3D with the cursor (desktop only) ---------- */
const CARDS = [
  { src: lifestyleCupMagazine, alt: "", cls: "left-[2%] top-[14%] w-[34%]", rot: -9, z: 1 },
  { src: lifestyleBeansJar, alt: "", cls: "right-[0%] top-[6%] w-[32%]", rot: 8, z: 2 },
  { src: editorialTable, alt: "", cls: "left-[24%] top-[2%] w-[38%]", rot: -2, z: 3 },
  { src: lifestyleCakeCup, alt: "", cls: "left-[10%] bottom-[0%] w-[30%]", rot: 5, z: 4 },
  { src: lifestyleSteamWindow, alt: "", cls: "right-[8%] bottom-[2%] w-[33%]", rot: -6, z: 5 },
];

function CollageStack() {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current, st = stage.current;
    if (!el || !st) return;
    const cards = st.querySelectorAll<HTMLElement>("[data-card]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // gentle settle-in of the stack
    const intro = gsap.from(cards, { y: 40, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, delay: 0.2, clearProps: "opacity,visibility" });
    if (window.innerWidth < 1024) return () => { intro.kill(); };
    const rx = gsap.quickTo(st, "rotationX", { duration: 0.9, ease: "power3" });
    const ry = gsap.quickTo(st, "rotationY", { duration: 0.9, ease: "power3" });
    const host = el.closest("section") ?? el;
    const move = (e: Event) => {
      const p = e as PointerEvent;
      const r = el.getBoundingClientRect();
      const nx = (p.clientX - r.left) / r.width - 0.5;
      const ny = (p.clientY - r.top) / r.height - 0.5;
      ry(Math.max(-1, Math.min(1, nx)) * 14);
      rx(Math.max(-1, Math.min(1, ny)) * -10);
      cards.forEach((c, i) => gsap.to(c, { x: nx * (i + 1) * 6, y: ny * (i + 1) * 5, duration: 0.9, ease: "power3", overwrite: "auto" }));
    };
    const leave = () => {
      rx(0); ry(0);
      cards.forEach((c) => gsap.to(c, { x: 0, y: 0, duration: 1, ease: "power3", overwrite: "auto" }));
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      intro.kill();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={wrap} aria-hidden className="relative h-full w-full [perspective:1400px]">
      <div ref={stage} className="relative h-full w-full [transform-style:preserve-3d]">
        {CARDS.map((c, i) => (
          <figure
            key={i}
            data-card
            className={`absolute m-0 bg-[#F7F1E7] p-[6px] shadow-[0_24px_50px_-18px_rgba(0,0,0,.65)] ${c.cls}`}
            style={{ zIndex: c.z, rotate: `${c.rot}deg`, transform: `translateZ(${i * 18}px)` }}
          >
            <img src={c.src} alt={c.alt} className="aspect-[3/4] w-full object-cover" loading="eager" />
          </figure>
        ))}
      </div>
    </div>
  );
}

function DesignedSlide() {
  return (
    <div className="container-editorial grid h-full grid-rows-[auto_1fr] items-center gap-4 pb-14 pt-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:grid-rows-1 md:gap-10 md:pt-0">
      <div className="order-2 space-y-5 md:order-1 md:space-y-6">
        <p data-hero-in className="text-[11px] uppercase tracking-[0.24em]" style={{ color: GOLD }}>
          Small-batch coffee · Everyday rituals
        </p>
        <h1 data-hero-title className="font-serif text-[clamp(52px,7.4vw,118px)] font-light leading-[0.92] tracking-[0.005em]" style={{ color: CREAM }}>
          la petite.elli
        </h1>
        <p data-hero-in className="max-w-[460px] font-serif text-xl font-light italic leading-[1.4] text-[#F7F1E7]/88 md:text-2xl">
          A quiet ritual of coffee, art, and everyday living.
        </p>
        <div data-hero-in className="flex flex-wrap gap-3 pt-1">
          <Link to="/collection" className={btnPrimary}>
            Explore Flavors <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/about" className={`${btnGhost} max-sm:hidden`}>
            Our Story
          </Link>
        </div>
      </div>
      <div className="order-1 h-[150px] w-[260px] justify-self-end md:order-2 md:h-[78%] md:w-full [@media(max-height:720px)_and_(max-width:767px)]:hidden">
        <CollageStack />
      </div>
    </div>
  );
}

const SLIDES: HeroSlide[] = [
  {
    kind: "designed",
    canvas: "none",
    reveal: "fade",
    textFx: "chars",
    content: <DesignedSlide />,
  },
  {
    kind: "photo",
    src: heroBags01,
    alt: "Four la petite.elli coffee bags on a sunlit wooden table",
    reveal: "shutters",
    textFx: "blur",
    content: (
      <Copy
        eyebrow="No. 01 · The Collection"
        title={<>Eight flavors, <br />eight moods.</>}
        body="From a bright Breakfast blend to a slow Mandheling Noir — one for every hour of your day."
        primary={{ to: "/collection", label: "Shop the eight" }}
      />
    ),
  },
  {
    kind: "photo",
    src: heroPourOver,
    alt: "Coffee pouring from a dripper into a white cup in warm light",
    reveal: "circle",
    textFx: "lines",
    content: (
      <Copy
        eyebrow="No. 02 · The ritual"
        title={<>One slow pour, <br />every morning.</>}
        body="Small batches, brewed the unhurried way. Ten quiet minutes before the day begins."
        primary={{ to: "/about", label: "Our story" }}
        secondary={{ to: "/collection", label: "See the flavors" }}
      />
    ),
  },
  {
    kind: "photo",
    src: dailyStrip,
    alt: "A cup of coffee beside an open notebook on a wooden desk",
    reveal: "diagonal",
    textFx: "words",
    content: (
      <Copy
        eyebrow="No. 03 · The Journal"
        title={<>Slow mornings, <br />written down.</>}
        body="Brewing notes, pairings and the small rituals that make an ordinary cup feel like an occasion."
        primary={{ to: "/journal", label: "Read the Journal" }}
      />
    ),
  },
  {
    kind: "photo",
    src: heroBags02,
    alt: "la petite.elli coffee bags lined up beside an open magazine and a cup",
    reveal: "zoom",
    textFx: "blur",
    content: (
      <Copy
        eyebrow="No. 04 · This season"
        title={<>Find your <br />everyday cup.</>}
        body="Pick a mood, brew it tomorrow morning. Small batches mean each release is here for a season."
        primary={{ to: "/collection", label: "Explore Flavors" }}
        secondary={{ to: "/collection/breakfast", label: "Start with Breakfast" }}
      />
    ),
  },
];
export function HomeHero() {
  return (
    <HeroStage
      slides={SLIDES}
      className={`bg-[#2a211b] ${HERO_H}`}
      overlay="linear-gradient(90deg, rgba(28,20,15,.78) 0%, rgba(28,20,15,.52) 48%, rgba(28,20,15,.22) 100%)"
      designedBg="radial-gradient(120% 100% at 78% 45%, #4a372b 0%, #2f241d 52%, #1f1813 100%)"
      accent={GOLD}
      intervalMs={7000}
    />
  );
}
