import Link from "next/link";
import {
  ArrowDownIcon,
  BadgeCheckIcon,
  LeafIcon,
  MapPinIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { GreenCursor } from "@/components/fx/green-cursor";
import { SignalField } from "@/components/fx/signal-field";
import { HeroCollectionLoop } from "@/components/public/hero-collection-loop";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";

const HERO_CUES = [
  { icon: ScaleIcon, label: "Weighed, then priced" },
  { icon: ShieldCheckIcon, label: "Verified weights" },
  { icon: MapPinIcon, label: "Pickup nationwide" },
] as const;

const FIELD_TAGS = [
  {
    label: "Verified weight",
    icon: ScaleIcon,
    className: "top-6 -left-4 lg:-left-9",
    motion: "animate-float-soft",
  },
  {
    label: "Rate / kg",
    icon: SparklesIcon,
    className: "top-1/3 -right-3 lg:-right-7",
    motion: "animate-float-soft-delayed",
  },
  {
    label: "Tracked to recycling",
    icon: BadgeCheckIcon,
    className: "bottom-24 -left-3 lg:-left-8",
    motion: "animate-float-soft-delayed",
  },
] as const;

/** Above-the-fold public hero: editorial message + local material-flow art. */
export function HomeHero() {
  return (
    <section
      aria-labelledby="hero-title"
      data-home-hero=""
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="field-grid pointer-events-none absolute inset-0 -z-20"
      />
      <SignalField
        className="-z-10"
        cellSize={52}
        appearance="theme"
        baseGrid={false}
        ambient={false}
        gridOrigin="start"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 -z-10 size-[560px] rounded-full bg-signal/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-40 -z-10 size-[380px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 -z-10 hidden h-px w-[62%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/20 to-transparent lg:block"
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            <span
              aria-hidden="true"
              className="relative flex size-2.5 items-center justify-center"
            >
              <span className="absolute inline-flex size-full rounded-full bg-primary/45 animate-live-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-primary ring-1 ring-foreground/20" />
            </span>
            01 · Smart waste collection · Bangladesh
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-display text-[2.75rem] leading-[0.96] font-semibold tracking-[-0.045em] text-balance sm:text-6xl xl:text-[4.75rem]"
          >
            <span className="block overflow-hidden pb-1">
              <span className="hero-rise block">Waste leaves your door.</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="hero-rise hero-rise-delayed block">
                <span className="hero-marker">Give it a second life.</span>
              </span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Bin Smart connects households across Bangladesh with verified
            collectors and recycling centres. Book a doorstep pickup, track
            every step, and see the exact amount before you pay.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <PickupCtaButton className="w-full sm:w-auto" />
            <Link
              href="/services"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "w-full sm:w-auto",
              )}
            >
              <RecycleIcon aria-hidden="true" />
              Explore services
            </Link>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 rounded-full font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none"
            >
              See how pickup works
              <ArrowDownIcon aria-hidden="true" className="size-4" />
            </a>
            <span className="hidden h-4 w-px bg-border sm:inline" aria-hidden="true" />
            <a
              href="#coverage"
              className="inline-flex items-center gap-1.5 rounded-full font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none motion-reduce:transition-none"
            >
              <MapPinIcon aria-hidden="true" className="size-4" />
              Explore coverage
            </a>
          </div>

          <ul className="mt-9 grid max-w-xl gap-3 border-t border-border/80 pt-6 sm:grid-cols-3">
            {HERO_CUES.map((cue) => {
              const Icon = cue.icon;
              return (
                <li
                  key={cue.label}
                  className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-primary"
                  >
                    <Icon className="size-4" />
                  </span>
                  {cue.label}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-[30rem] lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -inset-2 rounded-[2.75rem] border border-dashed border-primary/30 sm:-inset-3 sm:rounded-[3rem]"
            />
            <div
              data-cursor-surface="dark"
              className="premium-card premium-card-dark relative overflow-hidden rounded-[2.5rem] bg-[#10231B] ring-1 ring-foreground/10"
            >
              <div className="relative aspect-[4/5] w-full sm:aspect-[6/5] lg:aspect-[4/5]">
                <HeroCollectionLoop />
              </div>

              <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-[#F6F2E8]/95 px-3.5 py-2.5 text-[#10231B] shadow-lg ring-1 ring-[#10231B]/10 backdrop-blur-xs sm:inset-x-4 sm:bottom-4 sm:gap-3 sm:px-4 sm:py-3">
                <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium sm:text-sm">
                  <RecycleIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#155E43]"
                  />
                  <span>Doorstep to second life</span>
                </span>
                <span className="metric hidden shrink-0 text-[10px] tracking-[0.16em] text-[#10231B]/70 uppercase sm:inline">
                  Bin Smart pickup
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute top-4 right-4 z-10 hidden size-16 items-center justify-center rounded-full bg-signal text-signal-foreground shadow-md ring-4 ring-background sm:flex lg:-top-5 lg:-right-5 lg:size-24"
            >
              <span className="absolute inset-1.5 rounded-full border border-dashed border-[#10231B]/30 animate-turn-slow" />
              <LeafIcon className="size-6 lg:size-8" />
            </div>

            {FIELD_TAGS.map((tag) => {
              const Icon = tag.icon;
              return (
                <span
                  key={tag.label}
                  aria-hidden="true"
                  className={cn(
                    "absolute z-10 hidden items-center gap-1.5 rounded-full border border-[#10231B]/10 bg-[#FFFDF7]/95 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#10231B] shadow-[0_14px_30px_-20px_rgba(16,35,27,0.65)] backdrop-blur-xs lg:inline-flex",
                    tag.className,
                    tag.motion,
                  )}
                >
                  <Icon className="size-3.5 text-[#155E43]" />
                  {tag.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      <GreenCursor rootSelector="[data-home-hero]" />
    </section>
  );
}
