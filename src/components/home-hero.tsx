// Hero 工廠 — "From sunrise to midnight": five tall photos, one per blend, widen as the day (or the cursor) moves across.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { HeroStage, type HeroSlide } from "@/components/hero-stage";
import heroBags01 from "@/assets/hero-bags-01.webp";
import heroPourOver from "@/assets/hero-pour-over.jpg";
import dailyStrip from "@/assets/daily-strip.jpg";
import heroBags02 from "@/assets/hero-bags-02.webp";
import lifestyleSteamWindow from "@/assets/lifestyle-steam-window.webp";
import morningStrip from "@/assets/morning-strip.jpg";
import eveningStrip from "@/assets/evening-strip.jpg";
import editorialMachine from "@/assets/editorial-machine.webp";
import lifestyleCupMagazine from "@/assets/lifestyle-cup-magazine.webp";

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

/* ---------- slide 1: a day in five cups. Photos run from first light to lamp light, each named after its blend ---------- */
const DAY = [
  { name: "Sunrise", slug: "sunrise", src: morningStrip, pos: "42% 50%", tint: "#d9a441" },
  { name: "Breakfast", slug: "breakfast", src: editorialMachine, pos: "50% 80%", tint: "#7f9360" },
  { name: "Daily Ritual", slug: "daily-ritual", src: lifestyleCupMagazine, pos: "55% 45%", tint: "#5f86ab" },
  { name: "Golden Hour", slug: "golden-hour", src: lifestyleSteamWindow, pos: "50% 60%", tint: "#d8893a" },
  { name: "Midnight", slug: "midnight", src: eveningStrip, pos: "48% 60%", tint: "#8a7cc0" },
];

function DayPanels() {
  const [open, setOpen] = useState(1);
  const hover = useRef(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!hover.current) setOpen((n) => (n + 1) % DAY.length);
    }, 1900);
    return () => clearInterval(id);
  }, []);
  return (
    <div
      className="flex h-full w-full gap-[3px] md:gap-1"
      onPointerEnter={() => { hover.current = true; }}
      onPointerLeave={() => { hover.current = false; }}
    >
      {DAY.map((d, i) => (
        <Link
          key={d.slug}
          to="/collection/$slug"
          params={{ slug: d.slug }}
          onPointerEnter={() => setOpen(i)}
          onFocus={() => setOpen(i)}
          aria-label={`${d.name} coffee`}
          className="relative h-full min-w-0 basis-0 overflow-hidden no-underline transition-[flex-grow] duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none"
          style={{ flexGrow: i === open ? 2.9 : 1 }}
        >
          <img src={d.src} alt="" className="absolute left-1/2 top-0 h-full w-full min-w-[340px] max-w-none -translate-x-1/2 object-cover md:min-w-[430px]" style={{ objectPosition: d.pos }} />
          <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(31,24,19,.06)_50%,rgba(31,24,19,.84)_100%)]" />
          <span className="absolute inset-x-0 bottom-0 block p-4 max-md:hidden lg:p-5">
            <span aria-hidden className="mb-3 block h-[3px] w-7" style={{ background: d.tint }} />
            <span className={`block whitespace-nowrap font-serif leading-none text-[#F7F1E7] transition-[font-size] duration-700 ${i === open ? "text-[34px]" : "text-[21px]"}`}>{d.name}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

function DesignedSlide() {
  return (
    <div className="grid h-full grid-rows-[34%_minmax(0,1fr)] md:grid-rows-[46%_minmax(0,1fr)] lg:grid-cols-[minmax(0,37fr)_minmax(0,63fr)] lg:grid-rows-1">
      <div className="order-2 flex flex-col justify-start gap-3.5 px-6 pb-14 pt-5 md:justify-center md:gap-5 md:px-12 lg:order-1 lg:pb-12 lg:pl-[max(48px,calc((100vw-1280px)/2))] lg:pr-10">
        <p data-hero-in className="text-[12px] uppercase tracking-[0.2em]" style={{ color: GOLD }}>
          Small-batch coffee<span className="max-md:hidden"> · Everyday rituals</span>
        </p>
        <h1 data-hero-title className="font-serif text-[clamp(44px,5.6vw,88px)] font-light leading-[0.95]" style={{ color: CREAM }}>
          From sunrise to midnight.
        </h1>
        <p data-hero-in className="max-w-[400px] font-serif text-xl italic leading-[1.4] text-[#F7F1E7]/90 md:text-2xl">
          la petite.elli, a quiet ritual of coffee, art, and everyday living.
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
      <div className="order-1 min-h-0 lg:order-2">
        <DayPanels />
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
    sideD: "55%", // 1024px photo: keep it near its real size on large screens
    pos: "50% 55%",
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
      stackBg="#2a211b"
      intervalMs={7000}
    />
  );
}
