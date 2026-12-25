"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import {
  Building2Icon,
  MapPinIcon,
  MapPinOffIcon,
  SearchIcon,
  TruckIcon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicArea } from "@/lib/public-types";

function areaCountLabel(count: number): string {
  return count === 1 ? "1 active pickup area" : `${count} active pickup areas`;
}

function AreaEmptyState() {
  return (
    <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-border bg-muted/25 px-6 py-12 text-center sm:py-16">
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary ring-1 ring-foreground/10"
      >
        <MapPinOffIcon className="size-5" />
      </span>
      <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.025em]">
        No pickup areas are active right now
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Areas appear here as soon as operations open in them, so pickups
        aren&apos;t available until an area is listed. Check back soon.
      </p>
    </div>
  );
}

/** Honest loading placeholder for the request-time area list. */
export function ServiceAreaFinderSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading active pickup areas"
      className="rounded-[2.5rem] bg-card p-4 ring-1 ring-foreground/10 sm:p-6"
    >
      <div aria-hidden="true" className="rounded-[2rem] bg-muted/45 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Skeleton className="h-3.5 w-28 rounded-full" />
            <Skeleton className="mt-2 h-12 w-full rounded-2xl" />
          </div>
          <div className="flex flex-wrap gap-1.5 lg:col-span-5 lg:justify-end">
            {[64, 72, 60, 68].map((width, index) => (
              <Skeleton
                key={index}
                className="h-9 rounded-full"
                style={{ width }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 px-1">
        <Skeleton className="h-4 w-40 rounded-full" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div
            key={item}
            className="flex flex-col rounded-[1.75rem] bg-background/60 p-5 ring-1 ring-foreground/10"
          >
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-3.5 w-12 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-6 w-1/2 rounded-full" />
            <Skeleton className="mt-3 h-3.5 w-full rounded-full" />
            <Skeleton className="mt-2 h-3.5 w-4/5 rounded-full" />
            <Skeleton className="mt-6 h-3.5 w-32 rounded-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading active pickup areas…</span>
    </div>
  );
}

const chipBase =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none";

/**
 * Extra Home section 2: an interactive finder over active service areas from
 * `GET /api/public/areas`. Search and city chips filter the real DTOs; hidden
 * or inactive areas never reach the browser.
 */
export function ServiceAreaFinder({ areas }: { areas: PublicArea[] }) {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();

  const cities = useMemo(
    () =>
      Array.from(new Set(areas.map((area) => area.city))).sort((a, b) =>
        a.localeCompare(b),
      ),
    [areas],
  );

  const filteredAreas = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    return areas.filter((area) => {
      if (city !== "all" && area.city !== city) return false;
      if (!needle) return true;
      return `${area.name} ${area.city} ${area.description}`
        .toLowerCase()
        .includes(needle);
    });
  }, [areas, city, deferredQuery]);

  if (areas.length === 0) {
    return <AreaEmptyState />;
  }

  const hasFilters = query.trim().length > 0 || city !== "all";

  function clearFilters() {
    setQuery("");
    setCity("all");
  }

  return (
    <div className="rounded-[2.5rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
      <div className="rounded-[2rem] bg-muted/45 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <label
              htmlFor={searchId}
              className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase"
            >
              Search your area
            </label>
            <div className="relative mt-2">
              <SearchIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try Dhanmondi, Mirpur or Uttara…"
                autoComplete="off"
                spellCheck={false}
                className="h-12 rounded-2xl bg-card pr-11 pl-10 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  aria-label="Clear area search"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
                >
                  <XIcon aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="lg:col-span-5 lg:justify-self-end">
            <p
              id="area-city-label"
              className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase"
            >
              Filter by city
            </p>
            <div
              role="group"
              aria-labelledby="area-city-label"
              className="mt-2 flex flex-wrap gap-1.5 lg:justify-end"
            >
              <button
                type="button"
                aria-pressed={city === "all"}
                onClick={() => setCity("all")}
                className={cn(
                  chipBase,
                  city === "all"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                )}
              >
                All cities
              </button>
              {cities.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={city === item}
                  onClick={() => setCity(item)}
                  className={cn(
                    chipBase,
                    city === item
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1">
        <p
          role="status"
          aria-live="polite"
          className="text-sm text-muted-foreground"
        >
          {hasFilters
            ? `Showing ${filteredAreas.length} of ${areaCountLabel(areas.length)}`
            : areaCountLabel(areas.length)}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
          >
            <XIcon aria-hidden="true" className="size-3.5" />
            Clear filters
          </button>
        ) : null}
      </div>

      {filteredAreas.length > 0 ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAreas.map((area) => (
            <li key={area.id} className="h-full">
              <article
                data-public-area-card={area.name}
                className="flex h-full flex-col rounded-[1.75rem] bg-background/65 p-5 ring-1 ring-foreground/10 transition-[box-shadow,border-color] duration-300 hover:shadow-[0_18px_40px_-32px_rgba(16,35,27,0.45)] motion-reduce:transition-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-sky/45 px-2.5 py-1 text-[11px] font-semibold text-foreground">
                    <Building2Icon aria-hidden="true" className="size-3.5" />
                    {area.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-primary">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-primary"
                    />
                    Active
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance">
                  {area.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {area.description}
                </p>

                <div className="mt-auto pt-5">
                  <div className="flex items-center gap-2 border-t border-border/70 pt-4 text-xs text-muted-foreground">
                    <TruckIcon
                      aria-hidden="true"
                      className="size-4 shrink-0 text-primary"
                    />
                    Doorstep collection area
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4">
          <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-border bg-muted/25 px-6 py-12 text-center">
            <span
              aria-hidden="true"
              className="flex size-12 items-center justify-center rounded-2xl bg-card text-primary ring-1 ring-foreground/10"
            >
              <MapPinIcon className="size-5" />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.025em]">
              No active area matches that search
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Try another neighbourhood or city. If your area isn&apos;t listed,
              pickups aren&apos;t open there yet.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={clearFilters}
            >
              <XIcon aria-hidden="true" />
              Clear search &amp; filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
