"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  CheckIcon,
  MapPinIcon,
  TruckIcon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { cn } from "cn";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { buttonVariants } from "@/components/ui/button";

const INK = "#10231B";
const PAPER = "#F6F2E8";
const CARD = "#FFFDF7";
const LIME = "#C9F26B";
const FOREST = "#155E43";
const CLAY = "#E56B4A";
const SKY = "#72C7D9";

function ArtFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[1.35rem] border border-[#10231B]/10 bg-[#F6F2E8] p-2.5",
        className,
      )}
    >
      <svg
        viewBox="0 0 120 84"
        role="img"
        aria-label={label}
        className="h-auto w-full"
      >
        {children}
      </svg>
    </div>
  );
}

const STEPS = [
  {
    number: "01",
    eyebrow: "Request pickup",
    title: "Tell us what needs to go",
    description:
      "Choose your materials, select your pickup area and pick a preferred time window from your dashboard.",
    art: (
      <ArtFrame label="A phone form for a pickup request with a plus sign">
        <circle cx="24" cy="24" r="10" fill={SKY} stroke={INK} strokeWidth="3" />
        <path d="M20 24h8M24 20v8" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <rect x="36" y="9" width="48" height="64" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <rect x="48" y="19" width="24" height="6" rx="3" fill={LIME} stroke={INK} strokeWidth="2.2" />
        <path d="M47 35h26M47 45h19M47 55h23" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <circle cx="84" cy="62" r="13" fill={CLAY} stroke={INK} strokeWidth="3.2" />
        <path d="M84 56v12M78 62h12" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M100 24c4 2 5 6 3 10" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.4" />
      </ArtFrame>
    ),
  },
  {
    number: "02",
    eyebrow: "We confirm",
    title: "We check the route",
    description:
      "Our team reviews your request against active pickup areas and capacity, then confirms the schedule.",
    art: (
      <ArtFrame label="A clipboard with an approval check mark">
        <rect x="31" y="13" width="56" height="62" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <rect x="46" y="7" width="26" height="12" rx="5" fill={SKY} stroke={INK} strokeWidth="3" />
        <path d="M43 31h32M43 41h24M43 51h14" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <circle cx="78" cy="61" r="15" fill={LIME} stroke={INK} strokeWidth="3.2" />
        <path d="m71 61 5 5 9-11" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 23v30M96 34v26" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeDasharray="2 8" opacity="0.45" />
      </ArtFrame>
    ),
  },
  {
    number: "03",
    eyebrow: "We collect",
    title: "Pickup at your door",
    description:
      "Your assigned operator arrives in the confirmed window, checks the materials and records the verified weight.",
    art: (
      <ArtFrame label="A collection truck carrying a lime waste bin">
        <path d="M10 33h-5M10 43h-7M10 53h-4" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" opacity="0.45" />
        <rect x="18" y="28" width="50" height="36" rx="7" fill={FOREST} stroke={INK} strokeWidth="3.4" />
        <rect x="26" y="16" width="20" height="18" rx="4" fill={LIME} stroke={INK} strokeWidth="2.8" />
        <path d="M31 18v13M36 18v13M41 18v13" fill="none" stroke={INK} strokeWidth="1.7" opacity="0.45" />
        <path d="M68 39h17l12 13v12H68Z" fill={CARD} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
        <path d="M73 44h11l8 8H73Z" fill={SKY} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="36" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="36" cy="67" r="2.6" fill={LIME} />
        <circle cx="82" cy="67" r="8.5" fill={INK} stroke={PAPER} strokeWidth="3" />
        <circle cx="82" cy="67" r="2.6" fill={LIME} />
        <path d="M93 24h10M96 31h12" fill="none" stroke={CLAY} strokeWidth="3" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "04",
    eyebrow: "You pay",
    title: "A clear, final amount",
    description:
      "The amount is calculated from the verified weight at each material\'s live rate. Review it and pay securely from your dashboard.",
    art: (
      <ArtFrame label="A receipt beside a taka coin">
        <rect x="24" y="13" width="44" height="63" rx="9" fill={CARD} stroke={INK} strokeWidth="3.4" />
        <path d="M34 28h24M34 38h17M34 48h21" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />
        <path d="M34 61h12" fill="none" stroke={FOREST} strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="55" r="19" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <path d="M80 45v20M74 50h9.5a4.2 4.2 0 0 1 0 8.4H74" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="99" cy="28" r="8" fill={CLAY} stroke={INK} strokeWidth="2.8" />
        <path d="M99 24v8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      </ArtFrame>
    ),
  },
  {
    number: "05",
    eyebrow: "Recycled",
    title: "Back into circulation",
    description:
      "Collected material moves to sorting and recycling, and the outcome is recorded on your request.",
    art: (
      <ArtFrame label="A circular recycling loop around a leaf">
        <circle cx="60" cy="43" r="31" fill={LIME} stroke={INK} strokeWidth="3.4" />
        <circle cx="60" cy="43" r="23.5" fill="none" stroke={INK} strokeWidth="2.3" strokeDasharray="4 7" strokeLinecap="round" opacity="0.35" />
        <path d="M60 28c9 6 9.4 17.5 0 30-9.4-12.5-9-24 0-30Z" fill={FOREST} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M60 36v20M60 44l-6-5M60 50l7-6" fill="none" stroke={LIME} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M30 26c7-2 12 0 16 4 2 6 0 12-4 16-7 1-12-1-16-5-1-6 1-11 4-15Z" fill={CARD} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="m34 34 8 8M43 33l-9 9" fill="none" stroke={CLAY} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="92" cy="24" r="8" fill={SKY} stroke={INK} strokeWidth="2.8" />
        <path d="M92 28v-8" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="88" y="58" width="13" height="15" rx="3" fill={CLAY} stroke={INK} strokeWidth="2.6" />
      </ArtFrame>
    ),
  },
] as const;

const ROAD_PATH =
  "M 60 252 C 200 240, 300 264, 430 252 S 620 242, 745 252";
const STOP_X = [60, 232, 400, 568, 738] as const;

function TruckScene({
  progress,
  activeStep,
}: {
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
  activeStep: number;
}) {
  const truckX = useTransform(progress, [0, 1], [0, 600]);
  const truckY = useTransform(
    progress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -3, 2, -4, 0],
  );

  return (
    <svg
      viewBox="0 0 800 360"
      role="img"
      aria-label="A Bin Smart collection truck travelling along a route from a household through approval and collection to a recycling centre."
      className="h-full w-full"
    >
      <defs>
        <radialGradient id="truck-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={LIME} stopOpacity="0.35" />
          <stop offset="100%" stopColor={LIME} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* skyline */}
      <g opacity="0.32" fill={PAPER}>
        <rect x="42" y="128" width="34" height="72" rx="4" />
        <rect x="86" y="108" width="26" height="92" rx="4" />
        <rect x="122" y="142" width="40" height="58" rx="4" />
        <rect x="590" y="122" width="38" height="78" rx="4" />
        <rect x="640" y="96" width="30" height="104" rx="4" />
        <rect x="682" y="136" width="44" height="64" rx="4" />
      </g>
      <g opacity="0.5" fill={LIME}>
        <rect x="52" y="142" width="5" height="6" rx="1" />
        <rect x="64" y="142" width="5" height="6" rx="1" />
        <rect x="94" y="124" width="5" height="6" rx="1" />
        <rect x="104" y="140" width="5" height="6" rx="1" />
        <rect x="602" y="138" width="5" height="6" rx="1" />
        <rect x="650" y="112" width="5" height="6" rx="1" />
        <rect x="662" y="130" width="5" height="6" rx="1" />
        <rect x="696" y="150" width="5" height="6" rx="1" />
      </g>

      {/* waypoint labels */}
      <g fontFamily="var(--font-geist-mono), monospace" fontSize="9" fill={PAPER} opacity="0.7">
        <text x="46" y="300">HOME</text>
        <text x="208" y="300">APPROVE</text>
        <text x="376" y="300">COLLECT</text>
        <text x="548" y="300">PAY</text>
        <text x="702" y="300">RECYCLE</text>
      </g>

      {/* road base + lime progress */}
      <path d={ROAD_PATH} fill="none" stroke={PAPER} strokeOpacity="0.16" strokeWidth="26" strokeLinecap="round" />
      <path d={ROAD_PATH} fill="none" stroke={PAPER} strokeOpacity="0.4" strokeWidth="2" strokeDasharray="4 12" strokeLinecap="round" />
      <motion.path
        d={ROAD_PATH}
        fill="none"
        stroke={LIME}
        strokeWidth="4"
        strokeLinecap="round"
        style={{ pathLength: progress }}
      />

      {/* stop markers */}
      {STOP_X.map((x, index) => {
        const active = index === activeStep;
        const passed = index <= activeStep;
        return (
          <g key={x}>
            {active ? (
              <circle cx={x} cy={252} r="18" fill={LIME} opacity="0.16">
                <animate attributeName="r" values="12;21;12" dur="2.6s" repeatCount="indefinite" />
              </circle>
            ) : null}
            <circle
              cx={x}
              cy={252}
              r={active ? 10 : 7}
              fill={passed ? LIME : INK}
              stroke={active ? PAPER : passed ? INK : PAPER}
              strokeOpacity={active ? 0.75 : 0.35}
              strokeWidth="2"
            />
            {passed ? (
              <path
                d={`M ${x - 3} 252 l 2.4 2.6 l 4 -5.2`}
                fill="none"
                stroke={INK}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        );
      })}

      {/* destination recycling centre */}
      <g transform="translate(694 186)">
        <circle cx="26" cy="36" r="42" fill="url(#truck-glow)" />
        <path d="M2 52 L26 14 L50 52 Z" fill={FOREST} stroke={PAPER} strokeOpacity="0.45" strokeWidth="2" strokeLinejoin="round" />
        <path d="M20 52 V34 H32 V52" fill={LIME} stroke={INK} strokeWidth="2" />
        <path d="M36 28c5-3 9 1 11 5" fill="none" stroke={LIME} strokeWidth="2.4" strokeLinecap="round" />
      </g>

      {/* origin house */}
      <g transform="translate(24 190)">
        <path d="M2 40 L24 14 L46 40 Z" fill={SKY} stroke={PAPER} strokeOpacity="0.45" strokeWidth="2" strokeLinejoin="round" />
        <rect x="8" y="40" width="32" height="30" rx="3" fill={PAPER} stroke={PAPER} strokeOpacity="0.45" strokeWidth="2" />
        <rect x="20" y="50" width="9" height="20" rx="2" fill={INK} />
        <rect x="10" y="8" width="7" height="16" rx="2" fill={FOREST} stroke={PAPER} strokeOpacity="0.4" strokeWidth="1.5" />
      </g>

      {/* truck */}
      <motion.g style={{ x: truckX, y: truckY }}>
        <g transform="translate(60 180)">
          <ellipse cx="58" cy="78" rx="58" ry="7" fill={INK} opacity="0.55" />
          {/* cargo bin */}
          <rect x="2" y="18" width="70" height="46" rx="8" fill={FOREST} stroke={PAPER} strokeOpacity="0.55" strokeWidth="2.2" />
          <rect x="16" y="6" width="26" height="20" rx="5" fill={LIME} stroke={INK} strokeWidth="2.2" />
          <path d="M22 9v14M29 9v14M36 9v14" fill="none" stroke={INK} strokeWidth="1.5" opacity="0.45" />
          <path d="M12 44h48" stroke={PAPER} strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
          {/* cab */}
          <path d="M74 34h19l15 16v14H74Z" fill={PAPER} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M80 39h12l9 9H80Z" fill={SKY} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="108" cy="64" r="4" fill={LIME} stroke={INK} strokeWidth="1.8" />
          {/* wheels */}
          <circle cx="24" cy="68" r="10" fill={INK} stroke={PAPER} strokeWidth="2.6" />
          <circle cx="24" cy="68" r="3" fill={LIME} />
          <circle cx="92" cy="68" r="10" fill={INK} stroke={PAPER} strokeWidth="2.6" />
          <circle cx="92" cy="68" r="3" fill={LIME} />
          {/* motion lines */}
          <path d="M-6 34h-8M-4 44h-11M-2 54h-6" fill="none" stroke={LIME} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        </g>
      </motion.g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Mobile route                                                               */
/* -------------------------------------------------------------------------- */

function MobileRoute() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start center", "end center"],
  });
  const [activeStep, setActiveStep] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      STEPS.length - 1,
      Math.max(0, Math.floor(latest * STEPS.length)),
    );
    setActiveStep((current) => (current === next ? current : next));
  });

  return (
    <div className="mt-8 px-5 sm:px-8 lg:hidden" data-mobile-route>
      <div ref={trackRef} className="relative mx-auto w-full max-w-2xl">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-8 bottom-8 left-[1.375rem] w-[2px] rounded-full bg-primary/12"
        />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: scrollYProgress }}
          className="pointer-events-none absolute top-8 bottom-8 left-[1.375rem] w-[2px] origin-top rounded-full bg-gradient-to-b from-primary via-primary to-primary/40 shadow-[0_0_14px_rgba(21,94,67,0.35)]"
        />
        <ol className="relative space-y-4">
        {STEPS.map((step, index) => {
          const active = index === activeStep;
          const passed = index < activeStep;
          return (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              data-how-step={step.number}
              data-active={active ? "true" : "false"}
              data-reveal
              className="relative flex gap-3 sm:gap-4"
            >
              <motion.span
                aria-hidden="true"
                animate={{
                  scale: active ? 1.08 : 1,
                  backgroundColor: active || passed ? LIME : INK,
                  color: active || passed ? INK : LIME,
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "metric relative z-10 mt-4 flex size-11 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-4 ring-background",
                  active && "shadow-[0_0_0_6px_rgba(201,242,107,0.18)]",
                )}
              >
                {passed ? <CheckIcon className="size-4" /> : step.number}
              </motion.span>
              <motion.article
                animate={{
                  y: active ? -1 : 0,
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "min-w-0 flex-1 overflow-hidden rounded-[1.75rem] bg-card text-card-foreground ring-1 transition-[box-shadow,ring-color] duration-500",
                  active
                    ? "shadow-[0_22px_45px_-30px_rgba(16,35,27,0.55)] ring-primary/35"
                    : "shadow-[0_18px_40px_-34px_rgba(16,35,27,0.5)] ring-foreground/10",
                )}
              >
                <div className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_8rem] sm:gap-x-4 sm:p-5">
                  <div className="min-w-0 sm:col-start-1 sm:row-start-1">
                    <p className="metric text-[10px] font-semibold tracking-[0.16em] text-primary uppercase">
                      {step.eyebrow}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:col-start-1 sm:row-start-2">
                    {step.description}
                  </p>
                  <motion.div
                    animate={{
                      scale: active ? 1.05 : 1,
                      rotate: active ? -1.5 : 0,
                    }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="w-28 max-w-full sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-full sm:self-center"
                  >
                    {step.art}
                  </motion.div>
                </div>
              </motion.article>
            </motion.li>
          );
        })}
        <li className="pl-14 sm:pl-[3.75rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-4 py-3.5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              Every step updates your request timeline automatically.
            </span>
            <a
              href="#coverage"
              className="rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
            >
              Explore coverage
            </a>
          </div>
        </li>
        </ol>
      </div>
    </div>
  );
}

/**
 * Home section: five verified pickup steps told as a scroll-scrubbed truck
 * journey on desktop. Mobile uses a single vertical route with one unique
 * illustration per step, a scroll-driven progress spine, active step markers
 * and card reveals — no sticky positioning, so nothing overlaps the next
 * section. Reduced-motion users get the full vertical timeline.
 */
export function HomeHowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(4, Math.max(0, Math.floor(latest * 5)));
    setActiveStep((current) => (current === next ? current : next));
  });

  const current = STEPS[activeStep] ?? STEPS[0];

  return (
    <section
      id="how-it-works"
      aria-labelledby="home-how-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
              06 · How it works
            </p>
            <h2
              id="home-how-title"
              className="mt-3 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
            >
              Five clear steps.{" "}
              <span className="marker-highlight">One tracked pickup.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              See exactly what happens after you request a pickup, who handles
              it and how every step is recorded.
            </p>
          </div>
          <p className="metric inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-card px-3.5 py-2 text-[11px] tracking-[0.12em] text-muted-foreground uppercase ring-1 ring-foreground/10 lg:self-end">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Follow the route
          </p>
        </div>
      </div>

      {reduceMotion ? (
        <TimelineSteps className="mx-auto mt-10 w-full max-w-7xl px-5 sm:px-8" />
      ) : (
        <>
          <div
            ref={sectionRef}
            className="relative mt-8 hidden h-[320vh] lg:block"
          >
            <div className="sticky top-24 mx-auto h-[calc(100dvh-7.5rem)] max-h-[760px] min-h-[560px] w-full max-w-7xl px-8">
              <div className="grid h-full grid-cols-12 gap-6">
                <div className="relative col-span-7 overflow-hidden rounded-[2.5rem] bg-[#10231B] text-[#F6F2E8] ring-1 ring-[#10231B]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -left-16 size-72 rounded-full bg-[#C9F26B]/10 blur-3xl"
                  />
                  <div className="relative flex items-start justify-between gap-4 p-7">
                    <div>
                      <p className="metric text-[11px] tracking-[0.18em] text-[#C9F26B] uppercase">
                        Your pickup route
                      </p>
                      <p className="mt-2 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                        {current.eyebrow}
                      </p>
                    </div>
                    <span className="metric shrink-0 rounded-full border border-[#F6F2E8]/20 bg-[#F6F2E8]/8 px-3.5 py-1.5 text-[11px] tracking-[0.16em] text-[#F6F2E8] uppercase">
                      {current.number} / 05
                    </span>
                  </div>

                  <div className="absolute inset-x-0 top-24 bottom-20">
                    <TruckScene
                      progress={scrollYProgress}
                      activeStep={activeStep}
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="absolute right-5 bottom-16 hidden w-36 rotate-2 sm:block xl:w-44"
                  >
                    {current.art}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-[#F6F2E8]/10 bg-[#10231B]/80 px-7 py-4 backdrop-blur-xs">
                    <p className="metric text-[10px] tracking-[0.16em] text-[#F6F2E8]/60 uppercase">
                      Scroll to follow the route
                    </p>
                    <div className="flex items-center gap-1.5">
                      {STEPS.map((step, index) => (
                        <span
                          key={step.number}
                          aria-hidden="true"
                          className={cn(
                            "h-1.5 rounded-full transition-all duration-300",
                            index === activeStep
                              ? "w-7 bg-[#C9F26B]"
                              : index < activeStep
                                ? "w-3 bg-[#C9F26B]/50"
                                : "w-3 bg-[#F6F2E8]/20",
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <ol className="col-span-5 flex flex-col justify-center gap-3">
                  {STEPS.map((step, index) => {
                    const active = index === activeStep;
                    return (
                      <li key={step.number}>
                        <article
                          data-how-step={step.number}
                          data-active={active ? "true" : "false"}
                          className={cn(
                            "flex items-center gap-4 rounded-[1.5rem] px-5 py-4 ring-1 transition-[background-color,color,box-shadow,transform,opacity] duration-300",
                            active
                              ? "bg-card text-card-foreground shadow-[0_22px_45px_-30px_rgba(16,35,27,0.55)] ring-primary/40"
                              : "bg-card/55 text-foreground opacity-70 ring-foreground/10",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "metric flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                              active
                                ? "bg-[#10231B] text-[#C9F26B]"
                                : "bg-muted text-muted-foreground",
                            )}
                          >
                            {active ? (
                              <CheckIcon className="size-4" />
                            ) : (
                              step.number
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="metric text-[10px] font-medium tracking-[0.16em] text-primary uppercase">
                              {step.eyebrow}
                            </p>
                            <h3 className="mt-0.5 font-display text-lg leading-[1.1] font-semibold tracking-[-0.025em]">
                              {step.title}
                            </h3>
                            <p
                              className={cn(
                                "mt-1 text-xs leading-relaxed",
                                active
                                  ? "text-muted-foreground"
                                  : "text-muted-foreground/80",
                              )}
                            >
                              {step.description}
                            </p>
                          </div>
                        </article>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          <MobileRoute />
        </>
      )}

      <div className="mx-auto mt-8 w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 rounded-[2rem] bg-card p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="flex max-w-2xl items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <span
              aria-hidden="true"
              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-clay"
            />
            Every amount is calculated from verified weights and live category
            rates — never estimated in your browser.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <PickupCtaButton size="default" className="w-full sm:w-auto" />
            <Link
              href="#coverage"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "w-full sm:w-auto",
              )}
            >
              <MapPinIcon aria-hidden="true" />
              Explore coverage
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function TimelineSteps({ className }: { className?: string }) {
  return (
    <ol className={cn("grid gap-4 md:grid-cols-2", className)}>
      {STEPS.map((step) => (
        <li key={step.number} className="h-full">
          <article
            data-how-step={step.number}
            className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2 px-1 pt-1 pb-3">
              <span className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                Step {step.number}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                <TruckIcon aria-hidden="true" className="size-3.5 text-primary" />
                {step.eyebrow}
              </span>
            </div>

            {step.art}

            <div className="mt-4 flex flex-1 flex-col px-1 pb-1">
              <h3 className="font-display text-xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </article>
        </li>
      ))}
      <li className="md:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-5 py-4 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <ArrowRightIcon aria-hidden="true" className="size-4 text-primary" />
            Every step updates your request timeline automatically.
          </span>
          <a
            href="#coverage"
            className="rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            Explore coverage
          </a>
        </div>
      </li>
    </ol>
  );
}
