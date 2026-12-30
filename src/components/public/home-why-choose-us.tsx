"use client";

import { useRef, useState } from "react";
import {
  ClipboardCheckIcon,
  RecycleIcon,
  ScaleIcon,
  TruckIcon,
} from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { Reveal } from "@/components/motion/reveal";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { SectionIntro } from "@/components/public/section-intro";
import { cn } from "cn";

const BENEFITS = [
  {
    number: "01",
    icon: TruckIcon,
    title: "Pickup at your door",
    description:
      "Choose your materials, pickup area and a time that fits your household. No queues and no hauling sacks across town.",
    tile: "bg-signal text-signal-foreground",
  },
  {
    number: "02",
    icon: ScaleIcon,
    title: "Rates tied to real weight",
    description:
      "Every material has a clear per-kilogram rate, and every amount is based on the verified weight recorded at pickup.",
    tile: "bg-sky text-sky-foreground",
  },
  {
    number: "03",
    icon: ClipboardCheckIcon,
    title: "Every step is visible",
    description:
      "From request to confirmation, collection and payment, each stage has a clear status in your dashboard. You always know what comes next.",
    tile: "bg-clay text-clay-foreground",
  },
  {
    number: "04",
    icon: RecycleIcon,
    title: "A second life, recorded",
    description:
      "Sorted material moves on to recycling, and the outcome is logged on your request — from your doorstep to its next use.",
    tile: "bg-accent text-accent-foreground",
  },
] as const;

const WHEEL_RADIUS = 520;
const WHEEL_STEP_DEG = 30;
const WHEEL_PERSPECTIVE = 1200;

type Benefit = (typeof BENEFITS)[number];

function BenefitCard({
  benefit,
  className,
  active,
}: {
  benefit: Benefit;
  className?: string;
  active?: boolean;
}) {
  const Icon = benefit.icon;

  return (
    <article
      data-active={active ? "true" : undefined}
      className={cn(
        "premium-card group flex h-full flex-col rounded-[2rem] bg-card p-5 text-card-foreground ring-1 ring-foreground/10 transition-[box-shadow,border-color] duration-300 sm:p-6 lg:p-7",
        active && "ring-primary/45",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 items-center justify-center rounded-2xl ring-1 ring-foreground/10 sm:size-12",
            benefit.tile,
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="metric text-[11px] font-medium tracking-[0.18em] text-muted-foreground">
          {benefit.number}
        </span>
      </div>
      <h3 className="mt-5 font-display text-[1.3rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:mt-6 sm:text-[1.4rem]">
        {benefit.title}
      </h3>
      <p className="mt-2.5 text-[0.8125rem] leading-relaxed font-medium text-muted-foreground sm:mt-3 sm:text-sm">
        {benefit.description}
      </p>
    </article>
  );
}

function WheelCard({
  benefit,
  index,
  indexProgress,
  active,
}: {
  benefit: Benefit;
  index: number;
  indexProgress: MotionValue<number>;
  active: boolean;
}) {
  const offset = useTransform(indexProgress, (latest) => {
    const clamped = Math.min(BENEFITS.length - 1, Math.max(0, latest));
    return index - clamped;
  });

  const transform = useTransform(offset, (distance) => {
    const radians = (distance * WHEEL_STEP_DEG * Math.PI) / 180;
    const y = WHEEL_RADIUS * Math.sin(radians);
    const z = WHEEL_RADIUS * Math.cos(radians) - WHEEL_RADIUS;
    const rotateX = -distance * WHEEL_STEP_DEG;
    return `translate3d(0px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg)`;
  });

  const opacity = useTransform(offset, (distance) => {
    const absolute = Math.abs(distance);
    if (absolute <= 1.05) return 1;
    if (absolute >= 1.45) return 0;
    return 1 - (absolute - 1.05) / 0.4;
  });

  const zIndex = useTransform(offset, (distance) =>
    Math.round(100 - Math.abs(distance) * 20),
  );

  return (
    <motion.li
      data-wheel-card={benefit.number}
      data-active={active ? "true" : "false"}
      style={{ transform, opacity, zIndex }}
      className="absolute inset-0 will-change-transform"
    >
      <span
        aria-hidden="true"
        className="why-wheel-glow"
        data-visible={active ? "true" : "false"}
      />
      <BenefitCard benefit={benefit} active={active} />
    </motion.li>
  );
}

/**
 * Scroll-driven 3D wheel: the active card sits flat in the middle while the
 * card above tilts away at its top edge and the card below curves away at its
 * bottom edge — like rolling the wheel of a mouse through the section.
 */
function BenefitsWheel() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollYProgress } = useScroll({
    target: wheelRef,
    offset: ["start start", "end end"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    mass: 0.45,
  });
  const indexProgress = useTransform(
    smoothProgress,
    [0, 1],
    [0, BENEFITS.length - 1],
  );

  useMotionValueEvent(indexProgress, "change", (latest) => {
    const next = Math.min(
      BENEFITS.length - 1,
      Math.max(0, Math.round(latest)),
    );
    setActiveIndex((current) => (current === next ? current : next));
  });

  return (
    <div ref={wheelRef} className="relative h-[340vh] lg:h-[390vh]">
      <div className="sticky top-20 flex h-[calc(100dvh-6rem)] items-center justify-center lg:top-24 lg:h-[calc(100dvh-7.5rem)]">
        <div className="why-wheel-stage flex w-full flex-col items-center gap-4">
          <div className="relative flex h-[44rem] w-full max-w-[34rem] items-center justify-center">
            <span aria-hidden="true" className="why-wheel-ambient" />
            <div
              className="relative z-10 w-full"
              style={{ perspective: `${WHEEL_PERSPECTIVE}px` }}
            >
              <ul
                aria-label="Reasons households choose Bin Smart"
                className="relative h-[16.5rem] [transform-style:preserve-3d] lg:h-[16rem]"
              >
                {BENEFITS.map((benefit, index) => (
                  <WheelCard
                    key={benefit.number}
                    benefit={benefit}
                    index={index}
                    indexProgress={indexProgress}
                    active={activeIndex === index}
                  />
                ))}
              </ul>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex items-center gap-1.5"
            data-wheel-progress
          >
            {BENEFITS.map((benefit, index) => (
              <span
                key={benefit.number}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === activeIndex
                    ? "w-7 bg-primary"
                    : index < activeIndex
                      ? "w-3 bg-primary/45"
                      : "w-3 bg-foreground/15",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StaticBenefits() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {BENEFITS.map((benefit, index) => (
        <li key={benefit.number} className="h-full">
          <Reveal delay={index * 0.055} className="h-full">
            <BenefitCard benefit={benefit} className="h-full" />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/**
 * Home section 5: the practical reasons households choose Bin Smart. Written
 * around the real platform flow — no invented counts, ratings or savings.
 * Desktop and touch screens scroll the four cards through a 3D wheel; reduced
 * motion users get the same cards in a calm two-column grid.
 */
export function HomeWhyChooseUs() {
  const reduceMotion = useHydratedReducedMotion();

  return (
    <section
      aria-labelledby="home-why-title"
      className="field-zone field-zone--paper scroll-mt-24 border-t border-border/60"
    >
      <FieldBackdrop sticky />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionIntro
              id="home-why-title"
              eyebrow="05 · Why choose Bin Smart"
              title={
                <>
                  Cleaner doorsteps.{" "}
                  <span className="marker-highlight">Clearer handovers.</span>
                </>
              }
              description="Waste shouldn't disappear at the kerb. Bin Smart makes every pickup simple, transparent and traceable — from your door to its next use."
            />

            <Reveal delay={0.08} className="mt-8">
              <figure className="relative overflow-hidden rounded-[2rem] bg-signal p-6 text-signal-foreground ring-1 ring-foreground/10 sm:p-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-10 size-36 rounded-full border-[14px] border-foreground/10"
                />
                <p className="metric text-[11px] font-medium tracking-[0.2em] uppercase opacity-70">
                  Our promise
                </p>
                <blockquote className="mt-3 max-w-sm font-display text-2xl leading-[1.12] font-semibold tracking-[-0.03em] text-balance">
                  &ldquo;Waste isn&apos;t the end of the line. It&apos;s a
                  resource.&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-2 text-sm font-medium">
                  <RecycleIcon aria-hidden="true" className="size-4" />
                  Every pickup is tracked end to end.
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7">
          {reduceMotion ? <StaticBenefits /> : <BenefitsWheel />}
        </div>
      </div>
    </section>
  );
}
