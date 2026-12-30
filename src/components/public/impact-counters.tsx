"use client";

import { ArrowUpRightIcon, RecycleIcon, ScaleIcon, TruckIcon, UsersRoundIcon } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import type { PublicImpact } from "@/lib/public-types";

const integerFormat = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value);

const kgFormat = (value: number) =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: value > 0 && value < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  }).format(value);

function MetricValue({
  value,
  decimals = 0,
  format = integerFormat,
  className,
}: {
  value: number;
  decimals?: number;
  format?: (value: number) => string;
  className?: string;
}) {
  return (
    <CountUp
      value={value}
      decimals={decimals}
      formatValue={format}
      durationMs={1600}
      className={className}
    />
  );
}

export function ImpactCounters({
  impact,
  foundingYear,
}: {
  impact: PublicImpact;
  foundingYear: number;
}) {
  const collectedKg = impact.collectedGrams / 1000;
  const recycledKg = impact.recycledGrams / 1000;

  return (
    <div
      data-slot="impact-wall"
      className="premium-card relative overflow-hidden rounded-[2.5rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-9 lg:p-11"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full border-[28px] border-signal/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 size-64 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
            03 · Live impact
          </p>
          <h2
            id="home-impact-title"
            className="mt-3 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:text-4xl lg:text-5xl"
          >
            Every kilogram here was{" "}
            <span className="marker-highlight">actually weighed.</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed font-medium text-muted-foreground sm:text-base">
            These totals come straight from completed requests and recycling
            records — from our first collection in {foundingYear} to today.
          </p>
        </div>

        <p className="metric inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-accent px-3.5 py-2 text-[11px] tracking-[0.14em] text-accent-foreground uppercase ring-1 ring-foreground/10 lg:self-end">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
          Since {foundingYear}
        </p>
      </div>

      <Reveal delay={0.05} className="relative mt-9 sm:mt-11">
        <dl className="grid gap-4 lg:grid-cols-12">
          {/* Lead metric — collected weight */}
          <div className="premium-card premium-card-dark relative flex flex-col justify-between overflow-hidden rounded-[2rem] bg-[#10231B] p-6 text-[#F6F2E8] ring-1 ring-[#10231B] sm:p-8 lg:col-span-5 lg:min-h-72">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -bottom-14 size-48 rounded-full bg-[#C9F26B]/15 blur-2xl"
            />
            <div className="relative flex items-start justify-between gap-4">
              <span className="metric text-[11px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                Total collected
              </span>
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-2xl bg-[#C9F26B] text-[#10231B]"
              >
                <ScaleIcon className="size-5" />
              </span>
            </div>
            <div className="relative mt-8">
              <dd className="flex flex-wrap items-baseline gap-x-2.5">
                <MetricValue
                  value={collectedKg}
                  decimals={1}
                  format={kgFormat}
                  className="metric text-5xl leading-none font-semibold tracking-[-0.04em] text-[#F6F2E8] sm:text-6xl lg:text-7xl"
                />
                <span className="text-lg font-medium text-[#F6F2E8]/65 sm:text-xl">
                  kg
                </span>
              </dd>
              <dt className="sr-only">Kilograms of waste collected through verified handovers</dt>
              <div
                aria-hidden="true"
                className="mt-5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#F6F2E8]/12"
              >
                <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-[#C9F26B] to-[#72C7D9]" />
              </div>
              <p className="mt-4 max-w-xs text-xs leading-relaxed font-medium text-[#F6F2E8]/65">
                Verified weight recorded at the doorstep across completed
                pickups.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            <div className="premium-card premium-card--scroll flex flex-col rounded-[2rem] bg-muted/45 p-5 ring-1 ring-foreground/10 sm:p-6">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-sky text-sky-foreground ring-1 ring-foreground/10"
              >
                <RecycleIcon className="size-4.5" />
              </span>
              <dd className="metric mt-5 text-4xl leading-none font-semibold tracking-[-0.04em] sm:text-5xl">
                <MetricValue value={recycledKg} decimals={1} format={kgFormat} />
                <span className="ml-1 text-base font-medium text-muted-foreground">
                  kg
                </span>
              </dd>
              <dt className="mt-3 text-sm font-semibold">Back in circulation</dt>
              <p className="mt-1.5 text-xs leading-relaxed font-medium text-muted-foreground">
                Recyclable weight confirmed by recycling partners.
              </p>
            </div>

            <div className="flex flex-col rounded-[2rem] bg-muted/45 p-5 ring-1 ring-foreground/10 sm:p-6">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-signal text-signal-foreground ring-1 ring-foreground/10"
              >
                <TruckIcon className="size-4.5" />
              </span>
              <dd className="metric mt-5 text-4xl leading-none font-semibold tracking-[-0.04em] sm:text-5xl">
                <MetricValue value={impact.completedPickups} />
              </dd>
              <dt className="mt-3 text-sm font-semibold">Pickups completed</dt>
              <p className="mt-1.5 text-xs leading-relaxed font-medium text-muted-foreground">
                Requests fully completed after collection, payment and
                recycling.
              </p>
            </div>

            <div className="flex flex-col rounded-[2rem] bg-muted/45 p-5 ring-1 ring-foreground/10 sm:p-6">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-clay text-clay-foreground ring-1 ring-foreground/10"
              >
                <UsersRoundIcon className="size-4.5" />
              </span>
              <dd className="metric mt-5 text-4xl leading-none font-semibold tracking-[-0.04em] sm:text-5xl">
                <MetricValue value={impact.householdsServed} />
              </dd>
              <dt className="mt-3 text-sm font-semibold">Households served</dt>
              <p className="mt-1.5 text-xs leading-relaxed font-medium text-muted-foreground">
                Customers with at least one completed pickup.
              </p>
            </div>

            <div className="premium-card flex flex-wrap items-center justify-between gap-3 rounded-[1.5rem] bg-accent/70 px-5 py-3.5 ring-1 ring-foreground/10 sm:col-span-3">
              <p className="text-sm font-medium text-accent-foreground">
                <span className="metric font-semibold">
                  {impact.activePickupAreas}
                </span>{" "}
                active pickup{" "}
                {impact.activePickupAreas === 1 ? "area" : "areas"} accepting
                requests right now.
              </p>
              <a
                href="#service-area-finder"
                className="inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
              >
                Find your area
                <ArrowUpRightIcon aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
        </dl>
      </Reveal>
    </div>
  );
}
