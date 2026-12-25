import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  CheckIcon,
  PackageSearchIcon,
  RecycleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { PublicDataError } from "@/components/public/data-error";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { SectionIntro } from "@/components/public/section-intro";
import { Reveal } from "@/components/motion/reveal";
import { formatTakaFromPoisha } from "@/lib/format";
import { getPublicCategories } from "@/lib/public-api";
import { getCategoryHref } from "@/lib/public-config";
import type { PublicCategory } from "@/lib/public-types";

function ServiceCard({
  category,
  index,
}: {
  category: PublicCategory;
  index: number;
}) {
  const previewExamples = category.acceptedExamples.slice(0, 3);
  const extraCount = category.acceptedExamples.length - previewExamples.length;

  return (
    <Reveal delay={index * 0.045} className="h-full">
      <article
        data-service-card={category.slug}
        className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-card p-2.5 text-card-foreground ring-1 ring-foreground/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-32px_rgba(16,35,27,0.45)] motion-reduce:transform-none motion-reduce:transition-none"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.55rem] bg-muted">
          <Image
            src={category.image.url}
            alt={`${category.name} collection service illustration`}
            fill
            unoptimized
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
          />
          <span className="metric absolute top-3 left-3 inline-flex items-center rounded-full bg-[#10231B]/90 px-3 py-1.5 text-[11px] font-medium text-[#F6F2E8]">
            Service {String(index + 1).padStart(2, "0")}
          </span>
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#F6F2E8]/95 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#10231B] uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#155E43]" />
            Active
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 pt-5 pb-4 sm:px-4">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-foreground/10"
            >
              <RecycleIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-display text-[1.65rem] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
                {category.name} collection
              </h3>
              <p className="mt-1.5 text-xs font-medium tracking-[0.08em] text-muted-foreground uppercase">
                Doorstep pickup · active stream
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {category.description}
          </p>

          <div className="mt-4 rounded-2xl bg-muted/45 p-3.5 ring-1 ring-foreground/5">
            <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Accepted examples
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {previewExamples.map((example) => (
                <li
                  key={example}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs text-foreground ring-1 ring-foreground/10"
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="size-3 shrink-0 text-primary"
                  />
                  <span className="line-clamp-1">{example}</span>
                </li>
              ))}
              {extraCount > 0 ? (
                <li className="inline-flex items-center rounded-full px-1.5 py-1 text-xs font-medium text-primary">
                  +{extraCount} more in the catalog
                </li>
              ) : null}
            </ul>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3 border-t border-border/70 pt-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Rate per kg
              </p>
              <p className="metric mt-0.5 text-xl font-semibold tracking-[-0.02em] text-primary">
                {formatTakaFromPoisha(category.pricePerKgPoisha)}
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  / kg
                </span>
              </p>
            </div>
            <Link
              href={getCategoryHref(category.slug)}
              className="group/link inline-flex items-center gap-1 rounded-full text-sm font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              Full details
              <ArrowUpRightIcon
                aria-hidden="true"
                className="size-4 transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </Link>
          </div>

          <div className="mt-4">
            <PickupCtaButton
              label="Request Pickup"
              size="default"
              className="w-full"
            />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** Loading placeholder shown while the request-time service list resolves. */
export function ServicesGridSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading services"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="overflow-hidden rounded-[2rem] bg-card p-2.5 ring-1 ring-foreground/10"
        >
          <div className="aspect-[16/10] rounded-[1.55rem] bg-muted" />
          <div className="space-y-3 px-3.5 pt-5 pb-5">
            <div className="flex items-center gap-3">
              <div className="size-11 rounded-2xl bg-muted" />
              <div className="h-6 w-1/2 rounded-full bg-muted" />
            </div>
            <div className="h-3.5 w-full rounded-full bg-muted" />
            <div className="h-3.5 w-4/5 rounded-full bg-muted" />
            <div className="h-20 w-full rounded-2xl bg-muted/70" />
            <div className="h-11 w-full rounded-full bg-muted" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading services…</span>
    </div>
  );
}

async function ServicesCatalogContent() {
  const result = await getPublicCategories();

  if (!result.ok) {
    return (
      <PublicDataError
        title="Services couldn't load"
        message={result.message}
      />
    );
  }

  if (result.data.length === 0) {
    return (
      <PublicEmptyState
        icon={PackageSearchIcon}
        title="No collection services are active right now"
        description="Bin Smart builds its collection services directly from the active waste catalog. As soon as operations publish materials, each one will appear here with its own pickup service."
        action={
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
          >
            Check the waste categories
            <ArrowUpRightIcon aria-hidden="true" className="size-4" />
          </Link>
        }
      />
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground"
        >
          <ShieldCheckIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          Showing {result.data.length} active collection{" "}
          {result.data.length === 1 ? "service" : "services"} from the live
          catalog
        </p>
        <p className="text-xs text-muted-foreground">
          Rates and accepted materials are set by operations.
        </p>
      </div>

      <div
        data-services-grid
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        {result.data.map((category, index) => (
          <ServiceCard key={category.id} category={category} index={index} />
        ))}
      </div>
    </>
  );
}

/**
 * `/services`: active waste categories presented as doorstep collection
 * services. No separate service catalog exists — each service card is driven
 * entirely by the same live category DTO the customer request flow uses.
 */
export function ServicesCatalogSection() {
  return (
    <section
      id="collection-services"
      aria-labelledby="services-list-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="services-list-title"
            eyebrow="01 · Active collection services"
            title={
              <>
                One pickup service for every{" "}
                <span className="marker-highlight">active material.</span>
              </>
            }
            description="These are the waste streams open for collection right now. Pick a material to see accepted examples and its live per-kilogram rate."
          />
          <div className="flex max-w-sm shrink-0 items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-signal text-signal-foreground"
            >
              <RecycleIcon className="size-4" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your admin team controls the catalog. If a material is paused or
              removed, its service disappears here automatically.
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <Suspense fallback={<ServicesGridSkeleton />}>
            <ServicesCatalogContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
