import Image from "next/image";
import Link from "next/link";
import {
  LeafIcon,
  MapPinIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";

const HERO_CUES = [
  { icon: ScaleIcon, label: "Weighed, then priced" },
  { icon: ShieldCheckIcon, label: "Verified handovers" },
  { icon: MapPinIcon, label: "Local Dhaka pickups" },
] as const;

/** Above-the-fold public hero: editorial message + local material-flow art. */
export function HomeHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 -z-10 size-[520px] rounded-full bg-signal/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-40 -z-10 size-[360px] rounded-full bg-primary/10 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:grid-cols-12 lg:gap-8 lg:pt-16 lg:pb-24">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-signal ring-1 ring-foreground/20"
            />
            01 · Circular City Field Notes · Dhaka
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-display text-[2.75rem] leading-[0.96] font-semibold tracking-[-0.045em] text-balance sm:text-6xl xl:text-7xl"
          >
            Waste leaves your door.{" "}
            <span className="marker-highlight">Give it a second life.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Bin Smart connects Dhaka households with verified collectors and
            recycling centres. Request a pickup, follow every handover, and see
            how your waste is weighed, paid for and returned to use.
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
              Explore Services
            </Link>
          </div>

          <ul className="mt-9 grid max-w-xl gap-3 border-t border-border/80 pt-6 sm:grid-cols-3">
            {HERO_CUES.map((cue) => {
              const Icon = cue.icon;
              return (
                <li
                  key={cue.label}
                  className="flex items-center gap-2.5 text-sm text-muted-foreground"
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
              className="absolute -inset-3 rounded-[3rem] border border-dashed border-primary/30"
            />
            <div className="relative overflow-hidden rounded-[2.5rem] bg-[#10231B] shadow-[0_30px_70px_-38px_rgba(16,35,27,0.7)] ring-1 ring-foreground/10">
              <div className="relative aspect-[4/5] w-full sm:aspect-[6/5] lg:aspect-[4/5]">
                <Image
                  src="/images/public/hero-collection-loop.svg"
                  alt="Houses in a Dhaka neighbourhood send sorted plastic, paper, glass, metal, organic and e-waste past a central collection bin to a recycling truck."
                  fill
                  unoptimized
                  preload
                  fetchPriority="high"
                  sizes="(min-width: 1024px) 38vw, (min-width: 640px) 36rem, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl bg-[#F6F2E8]/95 px-4 py-3 text-[#10231B] shadow-lg ring-1 ring-[#10231B]/10">
                <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
                  <RecycleIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#155E43]"
                  />
                  <span className="truncate">Doorstep to second life</span>
                </span>
                <span className="metric shrink-0 text-[10px] tracking-[0.16em] text-[#10231B]/60 uppercase">
                  Field note 01
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="absolute -top-4 -right-4 hidden size-20 items-center justify-center rounded-full bg-signal text-signal-foreground shadow-md ring-4 ring-background sm:flex"
            >
              <LeafIcon className="size-8" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
