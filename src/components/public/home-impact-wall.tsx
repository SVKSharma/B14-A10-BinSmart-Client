import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, GaugeIcon } from "lucide-react";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { ImpactCounters } from "@/components/public/impact-counters";
import { PublicRetryButton } from "@/components/public/retry-button";
import { PUBLIC_FOUNDING_YEAR } from "@/lib/public-content";
import { getPublicImpact } from "@/lib/public-api";

export function HomeImpactSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading live impact figures"
      className="rounded-[2.5rem] bg-card p-6 ring-1 ring-foreground/10 sm:p-9 lg:p-11"
    >
      <div aria-hidden="true" className="max-w-2xl space-y-3">
        <div className="h-3.5 w-40 rounded-full bg-muted" />
        <div className="h-10 w-4/5 rounded-2xl bg-muted sm:h-12" />
        <div className="h-4 w-full rounded-full bg-muted/80" />
        <div className="h-4 w-2/3 rounded-full bg-muted/80" />
      </div>
      <div aria-hidden="true" className="mt-10 grid gap-4 lg:grid-cols-12">
        <div className="h-64 rounded-[2rem] bg-muted lg:col-span-5" />
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-44 rounded-[2rem] bg-muted/70" />
          ))}
          <div className="h-14 rounded-[1.5rem] bg-muted/70 sm:col-span-3" />
        </div>
      </div>
      <span className="sr-only">Loading live impact figures…</span>
    </div>
  );
}

async function ImpactWallContent() {
  const result = await getPublicImpact();

  if (!result.ok) {
    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-dashed border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary"
          >
            <GaugeIcon className="size-5" />
          </span>
          <div>
            <p className="font-display text-xl leading-tight font-semibold tracking-[-0.025em]">
              Live impact totals are refreshing
            </p>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed font-medium text-muted-foreground">
              We only show figures counted from real records, so we&apos;d
              rather show nothing than a guess. Explore the live catalog in the
              meantime.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <PublicRetryButton />
          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
          >
            Explore services
            <ArrowUpRightIcon aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ImpactCounters
      impact={result.data}
      foundingYear={PUBLIC_FOUNDING_YEAR}
    />
  );
}

/** Section 03: live, data-backed impact counters. */
export function HomeImpactWallSection() {
  return (
    <section
      aria-labelledby="home-impact-title"
      className="field-zone scroll-mt-24 overflow-hidden py-20 sm:py-24"
    >
      <FieldBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Suspense fallback={<HomeImpactSkeleton />}>
          <ImpactWallContent />
        </Suspense>
      </div>
    </section>
  );
}
