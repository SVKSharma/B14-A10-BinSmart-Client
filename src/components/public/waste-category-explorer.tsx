"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  InfoIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { formatTakaFromPoisha } from "@/lib/format";
import type { PublicCategory } from "@/lib/public-types";

function updateCategoryQuery(slug: string | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (slug) {
    url.searchParams.set("category", slug);
  } else {
    url.searchParams.delete("category");
  }
  window.history.replaceState(
    window.history.state,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

/** Loading placeholder shown while the request-time category list resolves. */
export function WasteCategoryExplorerSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading waste categories"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="overflow-hidden rounded-[2rem] bg-card p-2.5 ring-1 ring-foreground/10"
        >
          <div className="aspect-[16/9] rounded-[1.55rem] bg-muted" />
          <div className="space-y-3 px-3.5 pt-5 pb-5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-6 w-1/2 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-3.5 w-full rounded-full" />
            <Skeleton className="h-3.5 w-4/5 rounded-full" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-3.5 w-2/3 rounded-full" />
              <Skeleton className="h-3.5 w-5/6 rounded-full" />
              <Skeleton className="h-3.5 w-3/4 rounded-full" />
            </div>
            <Skeleton className="h-11 w-full rounded-full" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading waste categories…</span>
    </div>
  );
}

function ActivePill({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase",
        dark
          ? "bg-[#F6F2E8]/95 text-[#10231B]"
          : "bg-accent text-accent-foreground",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-[#155E43]" />
      Active
    </span>
  );
}

interface CategoryCatalogProps {
  categories: PublicCategory[];
  initialSelectedSlug: string | null;
  hasRequestMismatch: boolean;
}

function CategoryCatalog({
  categories,
  initialSelectedSlug,
  hasRequestMismatch,
}: CategoryCatalogProps) {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    initialSelectedSlug,
  );
  const selectedCategory =
    categories.find((category) => category.slug === selectedSlug) ?? null;

  function openDetails(slug: string) {
    setSelectedSlug(slug);
    updateCategoryQuery(slug);
  }

  function closeDetails() {
    setSelectedSlug(null);
    updateCategoryQuery(null);
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          data-category-count
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"
        >
          <ShieldCheckIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          Showing {categories.length} active waste{" "}
          {categories.length === 1 ? "category" : "categories"}
        </p>
        <p className="text-xs font-medium text-muted-foreground">
          Open a card&apos;s details to compare examples and rates.
        </p>
      </div>

      {hasRequestMismatch ? (
        <div
          role="status"
          data-category-notice
          className="mb-5 flex items-start gap-3 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm"
        >
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-clay"
          />
          <div>
            <p className="font-semibold text-foreground">
              That category isn&apos;t open for collection right now
            </p>
            <p className="mt-1 text-muted-foreground">
              The requested material isn&apos;t in the active catalog, so
              we&apos;re showing every category that is currently active.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category, index) => (
          <article
            key={category.id}
            data-category-card={category.slug}
            data-public-category-card={category.slug}
            className="premium-card premium-card--scroll flex h-full flex-col overflow-hidden rounded-[2rem] bg-card p-2.5 text-card-foreground ring-1 ring-foreground/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
          >
            <div className="relative aspect-[16/9] overflow-hidden rounded-[1.55rem] bg-muted">
              <Image
                src={category.image.url}
                alt={`${category.name} illustration`}
                fill
                unoptimized
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                className="object-cover"
              />
              <span className="metric absolute top-3 left-3 inline-flex items-center rounded-full bg-[#10231B]/90 px-3 py-1.5 text-[11px] font-medium text-[#F6F2E8]">
                Stream {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-3 bottom-3">
                <ActivePill dark />
              </span>
            </div>

            <div className="flex flex-1 flex-col px-3.5 pt-5 pb-4 sm:px-4">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-[1.65rem] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
                  {category.name}
                </h3>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed font-medium text-muted-foreground">
                {category.description}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-accent/55 px-4 py-3 ring-1 ring-primary/10">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Collection price per kg
                  </p>
                  <p
                    data-category-rate={category.slug}
                    className="metric mt-0.5 text-xl font-semibold tracking-[-0.02em] text-primary"
                  >
                    {formatTakaFromPoisha(category.pricePerKgPoisha)}
                    <span className="ml-1 text-xs font-normal text-muted-foreground">
                      / kg
                    </span>
                  </p>
                </div>
                <ScaleIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-primary"
                />
              </div>

              <div className="mt-4">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Accepted waste examples
                </p>
                <ul
                  data-category-accepted={category.slug}
                  className="mt-2 space-y-1.5"
                >
                  {category.acceptedExamples.map((example) => (
                    <li
                      key={example}
                      className="flex items-start gap-2 text-sm leading-snug font-medium text-foreground/85"
                    >
                      <CheckIcon
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto pt-5">
                <div className="flex flex-col gap-2 border-t border-border/70 pt-4 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    aria-haspopup="dialog"
                    data-category-details-trigger={category.slug}
                    onClick={() => openDetails(category.slug)}
                    className="w-full sm:flex-1"
                  >
                    <InfoIcon aria-hidden="true" />
                    View details
                  </Button>
                  <PickupCtaButton
                    label="Request Pickup"
                    size="default"
                    className="w-full sm:flex-1"
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Dialog.Root
        open={selectedCategory !== null}
        onOpenChange={(open) => {
          if (!open) closeDetails();
        }}
      >
        {selectedCategory ? (
          <Dialog.Portal>
            <Dialog.Backdrop
              data-slot="category-details-backdrop"
              className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none"
            />
            <Dialog.Popup
              data-slot="category-details-dialog"
              data-category-details={selectedCategory.slug}
              className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(90dvh,780px)] w-[min(94vw,760px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
            >
              <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
                <div className="min-w-0">
                  <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                    Waste category · live catalog
                  </p>
                  <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
                    {selectedCategory.name}
                  </Dialog.Title>
                </div>
                <Dialog.Close
                  aria-label="Close category details"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "icon-sm" }),
                    "shrink-0 rounded-full",
                  )}
                >
                  <XIcon aria-hidden="true" />
                </Dialog.Close>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
                <div className="relative aspect-[16/8] overflow-hidden rounded-[1.5rem] bg-muted ring-1 ring-foreground/10">
                  <Image
                    src={selectedCategory.image.url}
                    alt={`${selectedCategory.name} illustration`}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 700px, 94vw"
                    className="object-cover"
                  />
                  <span className="absolute top-3 right-3">
                    <ActivePill dark />
                  </span>
                </div>

                <Dialog.Description className="mt-5 text-sm leading-relaxed font-medium text-muted-foreground sm:text-base">
                  {selectedCategory.description}
                </Dialog.Description>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-accent/55 p-4 ring-1 ring-primary/10">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Collection price per kg
                    </p>
                    <p className="metric mt-1 text-2xl font-semibold tracking-[-0.02em] text-primary">
                      {formatTakaFromPoisha(selectedCategory.pricePerKgPoisha)}
                      <span className="ml-1 text-xs font-normal text-muted-foreground">
                        / kg
                      </span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed font-medium text-muted-foreground">
                      Applied to the verified weight recorded at pickup.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-muted/55 p-4 ring-1 ring-foreground/5">
                    <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      How this stream is handled
                    </p>
                    <p className="mt-2 flex items-start gap-2 text-sm leading-snug font-medium text-foreground/85">
                      <RecycleIcon
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary"
                      />
                      Collected at your doorstep, then moved to sorting and
                      recovery with the outcome recorded.
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="font-display text-lg font-semibold tracking-[-0.025em]">
                    Accepted waste examples
                  </h3>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">
                    Examples from the live category record. Keep this stream
                    separate from other materials.
                  </p>
                  <ul
                    data-category-dialog-accepted
                    className="mt-3 grid gap-2 sm:grid-cols-2"
                  >
                    {selectedCategory.acceptedExamples.map((example) => (
                      <li
                        key={example}
                        className="flex items-start gap-2 rounded-xl bg-background/70 px-3 py-2.5 text-sm leading-snug font-medium ring-1 ring-foreground/5"
                      >
                        <CheckIcon
                          aria-hidden="true"
                          className="mt-0.5 size-3.5 shrink-0 text-primary"
                        />
                        <span>{example}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-start gap-3 rounded-2xl border border-primary/15 bg-accent/45 p-4 text-sm leading-relaxed font-medium text-muted-foreground">
                  <ShieldCheckIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  <p>
                    Drain liquids, remove loose food residue where practical
                    and keep sharp or hazardous items out of every stream.
                    Not sure about an item? Check the sorting guide before
                    pickup.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-3 border-t border-border/70 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                <Link
                  href="/#sorting-guide"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
                >
                  Open the sorting guide
                  <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                </Link>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link
                    href="/services"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "default" }),
                    )}
                  >
                    Explore services
                    <ArrowUpRightIcon aria-hidden="true" />
                  </Link>
                  <PickupCtaButton label="Request Pickup" size="default" />
                </div>
              </div>
            </Dialog.Popup>
          </Dialog.Portal>
        ) : null}
      </Dialog.Root>
    </>
  );
}

/**
 * Interactive active-category directory. Data arrives from the server-side
 * public API read; this layer only handles the details dialog and the
 * shareable `?category=<slug>` selection. Inactive or unknown slugs are never
 * rendered — the page shows an honest notice and keeps every active category.
 */
export function WasteCategoryExplorer({
  categories,
}: {
  categories: PublicCategory[];
}) {
  const searchParams = useSearchParams();
  const rawRequested = searchParams.get("category");
  const requestedSlug =
    rawRequested && rawRequested.trim().length > 0
      ? rawRequested.trim()
      : null;
  const matched = requestedSlug
    ? (categories.find((category) => category.slug === requestedSlug) ?? null)
    : null;
  const hasRequestMismatch = requestedSlug !== null && matched === null;

  return (
    <CategoryCatalog
      key={`${requestedSlug ?? "all"}:${matched?.slug ?? "none"}`}
      categories={categories}
      initialSelectedSlug={matched?.slug ?? null}
      hasRequestMismatch={hasRequestMismatch}
    />
  );
}
