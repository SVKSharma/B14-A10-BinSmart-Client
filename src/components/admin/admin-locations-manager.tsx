"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleOffIcon,
  EyeIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import { formatCount, formatDhakaDate } from "@/lib/format";
import {
  ADMIN_LOCATION_PAGE_LIMIT,
  DEFAULT_ADMIN_LOCATIONS_QUERY,
  buildAdminLocationsQueryString,
  locationPlace,
  locationSortOptionValue,
  parseAdminLocationsQuery,
  parseLocationSortOptionValue,
  type AdminLocation,
  type AdminLocationsQueryState,
  type AdminLocationSortField,
  type AdminLocationStatusFilter,
  type LocationKindConfig,
} from "@/lib/admin-locations";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  useAdminLocationsList,
  useDeleteAdminLocation,
  useUpdateAdminLocation,
} from "@/hooks/use-admin-locations";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import {
  FilterBar,
  FilterControl,
  SearchInput,
} from "@/components/dashboard/search-filter";
import {
  DataTable,
  type DataTableColumn,
  type SortOrder,
} from "@/components/dashboard/data-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LocationStatusBadge,
  LocationUsageBadge,
} from "@/components/admin/location-badges";
import {
  LocationFormDialog,
  type LocationFormMode,
} from "@/components/admin/location-form-dialog";
import { LocationDetailDialog } from "@/components/admin/location-detail-dialog";

const STATUS_OPTIONS: Array<{
  value: AdminLocationStatusFilter;
  label: string;
  countKey: "all" | "active" | "inactive";
}> = [
  { value: "all", label: "All", countKey: "all" },
  { value: "active", label: "Active", countKey: "active" },
  { value: "inactive", label: "Inactive", countKey: "inactive" },
];

interface LocationManagerProps {
  config: LocationKindConfig;
}

/**
 * Admin manager for service areas (`/admin/areas`) and recycling centres
 * (`/admin/recycling-centers`). List state lives in the URL query; search,
 * status filter, sort and pagination run on the server. Create/edit share one
 * dialog; read-only details expose activate/deactivate and guarded delete.
 */
export function AdminLocationsManager({ config }: LocationManagerProps) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseAdminLocationsQuery(searchParams, config);
  const [searchState, setSearchState] = useState({
    input: query.q,
    syncedQ: query.q,
  });
  if (searchState.syncedQ !== query.q) {
    const keepInput = searchState.input.trim().slice(0, 100) === query.q;
    setSearchState({
      input: keepInput ? searchState.input : query.q,
      syncedQ: query.q,
    });
  }
  const searchInput = searchState.input;
  function setSearchInput(value: string) {
    setSearchState((current) => ({ ...current, input: value }));
  }
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  const [formState, setFormState] = useState<{
    mode: LocationFormMode;
    location?: AdminLocation;
  } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  function navigate(patch: Partial<AdminLocationsQueryState>) {
    const next: AdminLocationsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildAdminLocationsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: AdminLocationsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildAdminLocationsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useAdminLocationsList(config, query);
  const updateMutation = useUpdateAdminLocation(config);
  const deleteMutation = useDeleteAdminLocation(config);

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: ADMIN_LOCATION_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const counts = listQuery.data?.meta.counts ?? null;
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_ADMIN_LOCATIONS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_ADMIN_LOCATIONS_QUERY.sortOrder;

  const sortLabels: Record<string, string> = Object.fromEntries(
    config.sortOptions.map((option) => [option.value, option.label]),
  );

  function handleClearFilters() {
    setSearchInput("");
    navigate({
      q: "",
      status: "all",
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
    });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!(config.sortFields as readonly string[]).includes(sortBy)) return;
    navigate({ sortBy: sortBy as AdminLocationSortField, sortOrder, page: 1 });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseLocationSortOptionValue(String(value ?? ""), config);
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleOpenCreate() {
    setDetailId(null);
    setFormState({ mode: "create" });
  }

  function handleOpenEdit(location: AdminLocation) {
    setDetailId(null);
    setFormState({ mode: "edit", location });
  }

  function handleOpenDetails(location: AdminLocation) {
    setFormState(null);
    setDetailId(location.id);
  }

  function handleFormSaved(location: AdminLocation, mode: LocationFormMode) {
    if (mode === "create") {
      setSearchInput("");
      navigate({
        q: "",
        status: "all",
        sortBy: "createdAt",
        sortOrder: "desc",
        page: 1,
      });
      return;
    }
    queryClient.setQueryData(
      queryKeys.adminLocations.detail(config.kind, location.id),
      location,
    );
  }

  async function handleSetActive(location: AdminLocation, active: boolean) {
    try {
      const updated = await updateMutation.mutateAsync({
        id: location.id,
        payload: { active },
      });
      toast.success(
        active
          ? `${updated.name} is now active.`
          : `${updated.name} was deactivated and hidden from new selections.`,
      );
    } catch (caught) {
      toast.error(
        getApiErrorMessage(
          caught,
          `We couldn't change this ${config.singular}'s status. Please try again.`,
        ),
      );
      throw caught;
    }
  }

  async function handleDelete(location: AdminLocation) {
    try {
      await deleteMutation.mutateAsync(location.id);
      setDetailId(null);
      toast.success(`${location.name} was deleted.`);
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        (caught.code === "AREA_IN_USE" || caught.code === "CENTER_IN_USE")
      ) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.adminLocations.all(config.kind),
        });
      }
      throw caught;
    }
  }

  const columns: DataTableColumn<AdminLocation>[] = [
    {
      id: "name",
      header: config.kind === "areas" ? "Service area" : "Recycling centre",
      sortable: true,
      cell: (location) => (
        <button
          type="button"
          data-slot="location-row-open"
          data-location-id={location.id}
          onClick={() => handleOpenDetails(location)}
          className="group/location flex min-w-0 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary ring-1 ring-primary/10">
            <MapPinIcon aria-hidden="true" className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground group-hover/location:text-primary">
              {location.name}
            </span>
            <span className="mt-0.5 line-clamp-1 block max-w-72 text-xs text-muted-foreground">
              {location.description}
            </span>
          </span>
        </button>
      ),
    },
    {
      id: config.placeField,
      header: config.placeLabel,
      sortable: true,
      cell: (location) => (
        <span className="line-clamp-2 max-w-64 text-sm text-foreground/85">
          {locationPlace(location, config)}
        </span>
      ),
    },
    {
      id: "active",
      header: "Status",
      sortable: true,
      cell: (location) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <LocationStatusBadge active={location.active} />
          <LocationUsageBadge inUse={location.inUse} />
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Added",
      sortable: true,
      cell: (location) => (
        <time
          dateTime={location.createdAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(location.createdAt)}
        </time>
      ),
    },
    {
      id: "updatedAt",
      header: "Updated",
      sortable: true,
      cell: (location) => (
        <time
          dateTime={location.updatedAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(location.updatedAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      hideOnMobile: true,
      cell: (location) => (
        <span className="inline-flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`View details for ${location.name}`}
            data-slot="location-row-view"
            onClick={() => handleOpenDetails(location)}
          >
            <EyeIcon aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${location.name}`}
            data-slot="location-row-edit"
            onClick={() => handleOpenEdit(location)}
          >
            <PencilIcon aria-hidden="true" />
          </Button>
        </span>
      ),
    },
  ];

  function renderMobileRow(location: AdminLocation) {
    return (
      <div data-location-card={location.id} className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-primary/10">
            <MapPinIcon aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {location.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {locationPlace(location, config)}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <LocationStatusBadge active={location.active} />
              <LocationUsageBadge inUse={location.inUse} />
            </div>
          </div>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {location.description}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            aria-label={`View details for ${location.name}`}
            data-slot="location-card-view"
            onClick={() => handleOpenDetails(location)}
          >
            <EyeIcon aria-hidden="true" />
            View details
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            aria-label={`Edit ${location.name}`}
            data-slot="location-card-edit"
            onClick={() => handleOpenEdit(location)}
          >
            <PencilIcon aria-hidden="true" />
            Edit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div data-slot="admin-locations" data-location-kind={config.kind} className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {navConfig.workspaceLabel}
          </span>
        }
        title={
          config.kind === "areas"
            ? "Service areas, ready for every pickup."
            : "Recycling centres, connected end to end."
        }
        description={
          config.kind === "areas"
            ? "Create the pickup zones customers can choose, keep city and coverage notes current, and pause areas without touching existing requests. Areas linked to collection records are deactivated, never deleted."
            : "Keep the sorting and recovery facilities operators can route to up to date. Centres linked to collection records are deactivated, never deleted."
        }
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void listQuery.refetch()}
              loading={listQuery.isFetching && !isNavigating}
              className="h-10"
              data-slot="location-refresh"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenCreate}
              className="h-10"
              data-slot="location-new"
            >
              <PlusIcon aria-hidden="true" />
              New {config.singular}
            </Button>
          </>
        }
      />

      <div
        data-slot="location-stats"
        className="grid gap-4 sm:grid-cols-3"
        aria-busy={initialLoading || undefined}
      >
        <StatCard
          label={config.Plural}
          value={counts ? formatCount(counts.all) : "—"}
          hint="Live records, deleted ones are removed from the list."
          icon={<MapPinIcon aria-hidden="true" />}
          tone="sky"
          loading={initialLoading}
        />
        <StatCard
          label="Active"
          value={counts ? formatCount(counts.active) : "—"}
          hint="Available for new requests and operator selections."
          icon={<CircleCheckIcon aria-hidden="true" />}
          tone="primary"
          loading={initialLoading}
        />
        <StatCard
          label="Inactive"
          value={counts ? formatCount(counts.inactive) : "—"}
          hint="Hidden from new selections; existing requests keep saved details."
          icon={<CircleOffIcon aria-hidden="true" />}
          tone="neutral"
          loading={initialLoading}
        />
      </div>

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="location-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} ${meta.total === 1 ? config.singular : config.plural}${hasActiveFilters ? " match your view" : ""}`
              : `Loading ${config.plural}…`}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="location-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="location-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder={
            config.kind === "areas"
              ? "Search name, city or description…"
              : "Search name, address or description…"
          }
          label={`Search ${config.plural}`}
          disabled={initialLoading}
        />

        <div
          role="group"
          aria-label={`Filter ${config.plural} by status`}
          className="inline-flex rounded-full bg-muted p-1 ring-1 ring-foreground/10"
        >
          {STATUS_OPTIONS.map((option) => {
            const selected = query.status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                data-slot={`location-filter-${option.value}`}
                disabled={initialLoading}
                onClick={() => {
                  if (option.value !== query.status) {
                    navigate({ status: option.value, page: 1 });
                  }
                }}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-60 motion-reduce:transition-none",
                  selected
                    ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/10"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
                {counts ? (
                  <span className="metric text-xs text-muted-foreground">
                    {formatCount(counts[option.countKey])}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <FilterControl label="Sort">
          <Select
            value={locationSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={sortLabels}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label={`Sort ${config.plural}`}
              data-slot="location-sort"
              className="h-10 min-w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {config.sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterControl>
      </FilterBar>

      {listQuery.isError && listQuery.data ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh the {config.plural}. Showing the last loaded
              results.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void listQuery.refetch()}
            >
              Try again
            </Button>
          </span>
        </FormAlert>
      ) : null}

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(location) => location.id}
        caption={`${config.Plural}, newest first unless sorted otherwise`}
        loading={initialLoading}
        skeletonRows={5}
        refreshing={!initialLoading && refreshing && items.length > 0}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        onSortChange={handleSortChange}
        renderMobileRow={renderMobileRow}
        empty={
          listQuery.isError && !listQuery.data ? (
            <EmptyState
              icon={<CircleAlertIcon aria-hidden="true" className="text-destructive" />}
              title={`We couldn't load ${config.plural}`}
              description={getApiErrorMessage(
                listQuery.error,
                "Please check your connection and try again.",
              )}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void listQuery.refetch()}
                  loading={listQuery.isFetching}
                >
                  {!listQuery.isFetching ? <RotateCcwIcon aria-hidden="true" /> : null}
                  Try again
                </Button>
              }
            />
          ) : query.page > 1 && items.length === 0 ? (
            <EmptyState
              icon={<SearchXIcon aria-hidden="true" />}
              title={`This page has no ${config.plural}`}
              description={`Your current view has ${formatCount(meta.total)} ${meta.total === 1 ? config.singular : config.plural} across fewer pages.`}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ page: 1 })}
                >
                  Go to the first page
                </Button>
              }
            />
          ) : hasActiveFilters ? (
            <EmptyState
              icon={<SearchXIcon aria-hidden="true" />}
              title={`No ${config.plural} match these filters`}
              description="Try a different search term or status, or clear the filters to see everything."
              action={
                <Button type="button" variant="outline" onClick={handleClearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<SlidersHorizontalIcon aria-hidden="true" />}
              title={`No ${config.plural} yet`}
              description={
                config.kind === "areas"
                  ? "Add the first pickup zone so customers can choose where collections happen."
                  : "Add the first sorting or recovery facility operators can route collected waste to."
              }
              action={
                <Button type="button" onClick={handleOpenCreate}>
                  <PlusIcon aria-hidden="true" />
                  Add {config.singular}
                </Button>
              }
            />
          )
        }
        footer={
          items.length > 0 ? (
            <Pagination
              page={meta.page}
              pages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(page) => navigate({ page })}
              disabled={refreshing}
            />
          ) : null
        }
      />

      <LocationFormDialog
        open={formState !== null}
        mode={formState?.mode ?? "create"}
        config={config}
        location={formState?.location}
        onClose={() => setFormState(null)}
        onSaved={handleFormSaved}
      />

      <LocationDetailDialog
        locationId={detailId}
        config={config}
        onClose={() => setDetailId(null)}
        onEdit={handleOpenEdit}
        onSetActive={handleSetActive}
        onDelete={handleDelete}
      />
    </div>
  );
}
