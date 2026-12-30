"use client";

import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import {
  Building2Icon,
  ChevronDownIcon,
  MapPinIcon,
  MapPinOffIcon,
  SearchIcon,
  TruckIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import {
  BANGLADESH_DISTRICTS,
  BANGLADESH_DIVISIONS,
  resolveDistrictId,
} from "@/lib/bangladesh-locations";
import type { PublicArea } from "@/lib/public-types";

const PAGE_SIZE = 9;

const DIVISION_ORDER = new Map(
  BANGLADESH_DIVISIONS.map((division, index) => [division.name, index]),
);
const DISTRICT_ORDER = new Map(
  BANGLADESH_DISTRICTS.map((district, index) => [district.id, index]),
);
const DISTRICT_BY_ID = new Map(
  BANGLADESH_DISTRICTS.map((district) => [district.id, district]),
);

interface IndexedArea {
  area: PublicArea;
  districtId: string;
  district: string;
  division: string;
  haystack: string;
}

function indexAreas(areas: PublicArea[]): IndexedArea[] {
  return areas
    .map((area) => {
      const districtId =
        resolveDistrictId(area.city) ??
        resolveDistrictId(area.name) ??
        "unknown";
      const district = DISTRICT_BY_ID.get(districtId);
      const districtName = district?.name ?? area.city;
      const division = district?.division ?? "Other";
      return {
        area,
        districtId,
        district: districtName,
        division,
        haystack: `${area.name} ${area.city} ${districtName} ${division} ${area.description}`.toLowerCase(),
      };
    })
    .sort((left, right) => {
      // Keep the home city first, then follow the official division/district order.
      const leftDivision =
        left.division === "Dhaka" ? -1 : (DIVISION_ORDER.get(left.division) ?? 99);
      const rightDivision =
        right.division === "Dhaka" ? -1 : (DIVISION_ORDER.get(right.division) ?? 99);
      if (leftDivision !== rightDivision) return leftDivision - rightDivision;
      const leftDistrict = DISTRICT_ORDER.get(left.districtId) ?? 99;
      const rightDistrict = DISTRICT_ORDER.get(right.districtId) ?? 99;
      if (leftDistrict !== rightDistrict) return leftDistrict - rightDistrict;
      return left.area.name.localeCompare(right.area.name);
    });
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
      <p className="mt-2 max-w-md text-sm leading-relaxed font-medium text-muted-foreground">
        Pickup areas appear here as soon as operations opens them. Please check
        back shortly.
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
          <div className="lg:col-span-6">
            <Skeleton className="h-3.5 w-28 rounded-full" />
            <Skeleton className="mt-2 h-12 w-full rounded-2xl" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            <div>
              <Skeleton className="h-3.5 w-16 rounded-full" />
              <Skeleton className="mt-2 h-12 w-full rounded-2xl" />
            </div>
            <div>
              <Skeleton className="h-3.5 w-16 rounded-full" />
              <Skeleton className="mt-2 h-12 w-full rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 px-1">
        <Skeleton className="h-4 w-56 rounded-full" />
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
            <Skeleton className="mt-6 h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading active pickup areas…</span>
    </div>
  );
}

const selectClass =
  "h-12 w-full cursor-pointer appearance-none rounded-2xl border border-input bg-card pr-10 pl-3.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 motion-reduce:transition-none";

function FilterSelect({
  id,
  label,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase"
      >
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={onChange}
          className={selectClass}
        >
          {children}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </div>
  );
}

/**
 * Extra Home section 2: a nationwide finder over active service areas from
 * `GET /api/public/areas`. Search, division and district filters cover every
 * active area, and each card links straight into the pickup wizard with that
 * area preselected. Hidden or inactive areas never reach the browser.
 */
export function ServiceAreaFinder({ areas }: { areas: PublicArea[] }) {
  const [query, setQuery] = useState("");
  const [division, setDivision] = useState("all");
  const [district, setDistrict] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();
  const divisionId = useId();
  const districtId = useId();

  const indexed = useMemo(() => indexAreas(areas), [areas]);

  const coveredDistricts = useMemo(
    () => new Set(indexed.map((item) => item.districtId)).size,
    [indexed],
  );

  const districtOptions = useMemo(() => {
    if (division === "all") return BANGLADESH_DISTRICTS;
    return (
      BANGLADESH_DIVISIONS.find((item) => item.name === division)?.districts ??
      []
    );
  }, [division]);

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    const matches = indexed.filter((item) => {
      if (division !== "all" && item.division !== division) return false;
      if (district !== "all" && item.district !== district) return false;
      if (!needle) return true;
      return item.haystack.includes(needle);
    });
    if (!needle) return matches;

    // Rank direct name and district matches above broad division or
    // description matches, while keeping the base order for ties.
    function relevance(item: IndexedArea): number {
      const name = item.area.name.toLowerCase();
      const districtName = item.district.toLowerCase();
      const divisionName = item.division.toLowerCase();
      if (name === needle) return 0;
      if (name.startsWith(needle)) return 1;
      if (name.includes(needle)) return 2;
      if (districtName === needle) return 3;
      if (districtName.startsWith(needle)) return 4;
      if (districtName.includes(needle)) return 5;
      if (divisionName === needle) return 6;
      if (divisionName.startsWith(needle)) return 7;
      return 8;
    }

    return [...matches].sort((left, right) => relevance(left) - relevance(right));
  }, [deferredQuery, district, division, indexed]);

  if (areas.length === 0) {
    return <AreaEmptyState />;
  }

  const hasFilters =
    query.trim().length > 0 || division !== "all" || district !== "all";
  const visible = filtered.slice(0, limit);
  const remaining = filtered.length - visible.length;

  function handleDivisionChange(event: ChangeEvent<HTMLSelectElement>) {
    setDivision(event.target.value);
    setDistrict("all");
    setLimit(PAGE_SIZE);
  }

  function handleDistrictChange(event: ChangeEvent<HTMLSelectElement>) {
    setDistrict(event.target.value);
    setLimit(PAGE_SIZE);
  }

  function handleQueryChange(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.target.value);
    setLimit(PAGE_SIZE);
  }

  function clearSearch() {
    setQuery("");
    setLimit(PAGE_SIZE);
  }

  function clearFilters() {
    setQuery("");
    setDivision("all");
    setDistrict("all");
    setLimit(PAGE_SIZE);
  }

  return (
    <div className="premium-card premium-card--scroll rounded-[2.5rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6">
      <div className="rounded-[2rem] bg-muted/45 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <label
              htmlFor={searchId}
              className="text-xs font-semibold tracking-[0.1em] text-muted-foreground uppercase"
            >
              Search nationwide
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
                onChange={handleQueryChange}
                placeholder="Try Savar, Sylhet, Cox's Bazar or Dhanmondi…"
                autoComplete="off"
                spellCheck={false}
                className="h-12 rounded-2xl bg-card pr-11 pl-10 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  aria-label="Clear area search"
                  onClick={clearSearch}
                  className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
                >
                  <XIcon aria-hidden="true" className="size-4" />
                </button>
              ) : null}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
            <FilterSelect
              id={divisionId}
              label="Division"
              value={division}
              onChange={handleDivisionChange}
            >
              <option value="all">All divisions</option>
              {BANGLADESH_DIVISIONS.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </FilterSelect>
            <FilterSelect
              id={districtId}
              label="District"
              value={district}
              onChange={handleDistrictChange}
            >
              <option value="all">All districts</option>
              {districtOptions.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </FilterSelect>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1">
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium text-muted-foreground"
        >
          {hasFilters
            ? `Showing ${filtered.length} of ${areas.length} active pickup areas`
            : `${areas.length} active pickup areas across ${coveredDistricts} districts`}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full text-xs font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none motion-reduce:transition-none"
          >
            <XIcon aria-hidden="true" className="size-3.5" />
            Clear filters
          </button>
        ) : null}
      </div>

      {visible.length > 0 ? (
        <>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map(({ area, division: areaDivision, district: areaDistrict }) => (
              <li key={area.id} className="h-full">
                <article
                  data-public-area-card={area.name}
                  className="premium-card premium-card--scroll flex h-full flex-col rounded-[1.75rem] bg-background/65 p-5 ring-1 ring-foreground/10 transition-[box-shadow,border-color] duration-300 motion-reduce:transition-none"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky/45 px-2.5 py-1 text-[11px] font-semibold text-foreground">
                      <Building2Icon aria-hidden="true" className="size-3.5" />
                      {areaDivision} division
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
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <MapPinIcon aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                    {areaDistrict} district
                    {area.city && area.city !== areaDistrict
                      ? ` · ${area.city}`
                      : ""}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed font-medium text-muted-foreground">
                    {area.description}
                  </p>

                  <div className="mt-auto pt-5">
                    <div className="flex items-center gap-2 border-t border-border/70 pt-4 text-xs font-medium text-muted-foreground">
                      <TruckIcon
                        aria-hidden="true"
                        className="size-4 shrink-0 text-primary"
                      />
                      Doorstep collection available
                    </div>
                    <PickupCtaButton
                      size="sm"
                      label="Request pickup here"
                      nextPath={`/dashboard/request-pickup?area=${encodeURIComponent(area.id)}`}
                      className="mt-3 w-full"
                    />
                  </div>
                </article>
              </li>
            ))}
          </ul>

          {remaining > 0 ? (
            <div className="mt-6 flex flex-col items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLimit((current) => current + PAGE_SIZE)}
              >
                Show {Math.min(PAGE_SIZE, remaining)} more areas
                <ChevronDownIcon aria-hidden="true" />
              </Button>
              <p className="text-xs font-medium text-muted-foreground">
                Showing {visible.length} of {filtered.length} matching areas
              </p>
            </div>
          ) : null}
        </>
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
            <p className="mt-2 max-w-md text-sm leading-relaxed font-medium text-muted-foreground">
              Try another district, upazila or spelling, or clear the filters
              to see every pickup area.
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
