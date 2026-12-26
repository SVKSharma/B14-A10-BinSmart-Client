"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  ClipboardListIcon,
  EyeIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDate,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  DEFAULT_OPERATOR_REQUESTS_QUERY,
  OPERATOR_REQUEST_PAGE_LIMIT,
  OPERATOR_REQUEST_SORT_OPTIONS,
  buildOperatorRequestsQueryString,
  isOperatorRequestSortField,
  operatorRequestSortOptionValue,
  operatorRequestsQueryToFilters,
  parseOperatorRequestSortOptionValue,
  parseOperatorRequestsQuery,
  type OperatorRequestSortField,
  type OperatorRequestStatusFilter,
  type OperatorRequestSummary,
  type OperatorRequestsQueryState,
} from "@/lib/operator-requests";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
} from "@/lib/request-status";
import { pickupTimeSlotLabel } from "@/lib/customer-requests";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useOperatorRequestsList } from "@/hooks/use-operator-requests";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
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
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/customer/request-badges";

const SORT_OPTION_LABELS: Record<string, string> = Object.fromEntries(
  OPERATOR_REQUEST_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_FILTER_OPTIONS: Array<{
  value: OperatorRequestStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  ...REQUEST_STATUSES.map((status) => ({
    value: status,
    label: REQUEST_STATUS_META[status].label,
  })),
];

const STATUS_FILTER_LABELS: Record<string, string> = Object.fromEntries(
  STATUS_FILTER_OPTIONS.map((option) => [option.value, option.label]),
);

function requestFeeLabel(request: OperatorRequestSummary): string {
  return request.finalFeePoisha !== null ? "Final fee" : "Estimated fee";
}

function requestFeeValue(request: OperatorRequestSummary): string {
  return formatTakaFromPoisha(
    request.finalFeePoisha ?? request.estimatedFeePoisha,
  );
}

function categoriesSummary(request: OperatorRequestSummary): string {
  const shown = request.categories
    .slice(0, 3)
    .map(
      (category) =>
        `${category.name} · ${formatKgFromGrams(category.estimatedGrams)}`,
    );
  const rest = request.categories.length - shown.length;
  return rest > 0 ? `${shown.join(", ")} +${rest} more` : shown.join(", ");
}

/**
 * Operator assigned-request list at `/operator/requests`.
 *
 * Search (request number, customer name or pickup address), status filter,
 * sort and page live in the URL so refresh, back/forward and shared links
 * restore the same view. All searching, filtering, sorting and pagination run
 * on the server, which scopes every row to the signed-in operator.
 */
export function OperatorRequestsManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseOperatorRequestsQuery(searchParams);
  const [searchState, setSearchState] = useState({
    input: query.q,
    syncedQ: query.q,
  });

  // Adjust the text field when the URL changes from outside the input
  // (back/forward, Clear filters) while keeping a trailing space the user is
  // still typing. Documented React pattern: adjust state during render.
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

  function navigate(patch: Partial<OperatorRequestsQueryState>) {
    const next: OperatorRequestsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildOperatorRequestsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: OperatorRequestsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildOperatorRequestsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useOperatorRequestsList(
    operatorRequestsQueryToFilters(query),
  );

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: OPERATOR_REQUEST_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_OPERATOR_REQUESTS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_OPERATOR_REQUESTS_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_OPERATOR_REQUESTS_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!isOperatorRequestSortField(sortBy)) return;
    const nextSortBy: OperatorRequestSortField = sortBy;
    navigate({ sortBy: nextSortBy, sortOrder, page: 1 });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseOperatorRequestSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorRequests.all(),
    });
  }

  const columns: DataTableColumn<OperatorRequestSummary>[] = [
    {
      id: "request",
      header: "Request",
      cell: (request) => (
        <span className="block min-w-0">
          <Link
            href={`/operator/requests/${request.id}`}
            data-slot="operator-request-row-open"
            data-request-id={request.id}
            className="metric rounded-sm text-sm font-semibold text-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {request.requestNumber}
          </Link>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {formatCount(request.itemCount)} categor
            {request.itemCount === 1 ? "y" : "ies"} ·{" "}
            {formatKgFromGrams(request.totalEstimatedGrams)} estimated
          </span>
        </span>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      cell: (request) => (
        <span className="block min-w-0">
          <span className="block text-sm font-medium break-words text-foreground">
            {request.customer.name}
          </span>
          <span className="metric mt-0.5 block text-xs text-muted-foreground">
            {request.customer.phone}
          </span>
        </span>
      ),
    },
    {
      id: "preferredDate",
      header: "Pickup",
      sortable: true,
      cell: (request) => (
        <span className="block min-w-0 text-xs leading-relaxed">
          <span className="metric block font-medium whitespace-nowrap text-foreground">
            {formatDhakaDate(request.pickup.preferredDate)}
          </span>
          <span className="block text-muted-foreground">
            Preferred · {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)}
          </span>
          {request.schedule ? (
            <span className="mt-1 block font-medium text-primary">
              Scheduled {formatDhakaDate(request.schedule.pickupDate)} ·{" "}
              {pickupTimeSlotLabel(request.schedule.timeSlot)}
            </span>
          ) : null}
          <span className="mt-1 block max-w-56 text-muted-foreground">
            {request.serviceArea.name}, {request.serviceArea.city} ·{" "}
            {request.pickup.addressLine}
          </span>
        </span>
      ),
    },
    {
      id: "categories",
      header: "Waste categories",
      cell: (request) => (
        <span className="block max-w-64 text-xs leading-relaxed break-words text-foreground">
          {categoriesSummary(request)}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (request) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
        </span>
      ),
    },
    {
      id: "fee",
      header: "Fee",
      headerClassName: "text-right",
      className: "text-right",
      cell: (request) => (
        <span className="metric inline-flex flex-col items-end gap-0.5 whitespace-nowrap">
          <span className="text-sm font-medium text-foreground">
            {requestFeeValue(request)}
          </span>
          <span className="text-xs text-muted-foreground">
            {requestFeeLabel(request)}
          </span>
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      hideOnMobile: true,
      cell: (request) => (
        <Link
          href={`/operator/requests/${request.id}`}
          aria-label={`Open assigned request ${request.requestNumber}`}
          data-slot="operator-request-row-view"
          data-request-id={request.id}
          className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
        >
          <EyeIcon aria-hidden="true" />
        </Link>
      ),
    },
  ];

  function renderMobileRow(request: OperatorRequestSummary) {
    return (
      <div data-operator-request-card={request.id} className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/operator/requests/${request.id}`}
              className="metric rounded-sm text-sm font-semibold text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {request.requestNumber}
            </Link>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {formatCount(request.itemCount)} categor
              {request.itemCount === 1 ? "y" : "ies"} ·{" "}
              {formatKgFromGrams(request.totalEstimatedGrams)}
            </p>
          </div>
          <span className="metric shrink-0 text-right">
            <span className="block text-sm font-medium text-foreground">
              {requestFeeValue(request)}
            </span>
            <span className="block text-[10px] text-muted-foreground uppercase">
              {requestFeeLabel(request)}
            </span>
          </span>
        </div>
        <div className="rounded-xl bg-muted/45 px-3 py-2 text-xs">
          <p className="font-medium break-words text-foreground">
            {request.customer.name}
          </p>
          <p className="metric mt-0.5 break-words text-muted-foreground">
            {request.customer.phone} · {request.customer.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Preferred pickup</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.pickup.preferredDate)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Confirmed schedule</dt>
            {request.schedule ? (
              <>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDate(request.schedule.pickupDate)}
                </dd>
                <dd className="mt-0.5 text-[11px] text-muted-foreground">
                  {pickupTimeSlotLabel(request.schedule.timeSlot)}
                </dd>
              </>
            ) : (
              <dd className="mt-0.5 text-muted-foreground">Not scheduled</dd>
            )}
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Pickup area & address</dt>
            <dd className="mt-0.5 break-words text-foreground">
              {request.serviceArea.name}, {request.serviceArea.city} ·{" "}
              {request.pickup.addressLine}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">Waste categories</dt>
            <dd className="mt-0.5 break-words text-foreground">
              {categoriesSummary(request)}
            </dd>
          </div>
        </dl>
        <Link
          href={`/operator/requests/${request.id}`}
          aria-label={`Open assigned request ${request.requestNumber}`}
          data-slot="operator-request-card-view"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full",
          )}
        >
          <EyeIcon aria-hidden="true" />
          Open request
        </Link>
      </div>
    );
  }

  return (
    <div data-slot="operator-requests" className="space-y-6">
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
        title="Your assigned pickups."
        description="Search your assigned requests by request number, customer name or pickup address, filter by status, and open a request to confirm or reschedule its pickup slot."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10"
            onClick={handleRefresh}
            loading={listQuery.isFetching && !isNavigating}
            data-slot="operator-requests-refresh"
          >
            {!(listQuery.isFetching && !isNavigating) ? (
              <RefreshCwIcon aria-hidden="true" />
            ) : null}
            Refresh
          </Button>
        }
      />

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="operator-requests-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} assigned request${meta.total === 1 ? "" : "s"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading assigned requests…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="operator-requests-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="operator-request-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search request, customer or address"
          label="Search assigned requests by request number, customer name or pickup address"
          disabled={initialLoading}
        />

        <FilterControl label="Status">
          <Select
            value={query.status}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in STATUS_FILTER_LABELS)) return;
              navigate({
                status: raw as OperatorRequestStatusFilter,
                page: 1,
              });
            }}
            items={STATUS_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter assigned requests by status"
              data-slot="operator-request-status-filter"
              className="h-10 min-w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {STATUS_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterControl>

        <FilterControl label="Sort">
          <Select
            value={operatorRequestSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort assigned requests"
              data-slot="operator-request-sort"
              className="h-10 min-w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {OPERATOR_REQUEST_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh your assigned requests. Showing the last
              loaded results.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void listQuery.refetch()}
              loading={listQuery.isFetching}
            >
              {!listQuery.isFetching ? (
                <RotateCcwIcon aria-hidden="true" />
              ) : null}
              Try again
            </Button>
          </span>
        </FormAlert>
      ) : null}

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(request) => request.id}
        caption="Your assigned pickup requests, newest first unless sorted otherwise"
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
              icon={
                <CircleAlertIcon
                  aria-hidden="true"
                  className="text-destructive"
                />
              }
              title="We couldn't load your assigned requests"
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
                  {!listQuery.isFetching ? (
                    <RotateCcwIcon aria-hidden="true" />
                  ) : null}
                  Try again
                </Button>
              }
            />
          ) : query.page > 1 && items.length === 0 ? (
            <EmptyState
              icon={<SearchXIcon aria-hidden="true" />}
              title="This page has no assigned requests"
              description={`Your current view has ${formatCount(meta.total)} assigned request${meta.total === 1 ? "" : "s"} across fewer pages.`}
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
              title="No assigned requests match these filters"
              description="Try a different request number, customer name, pickup address, status or sort order, or clear the filters to see every request assigned to you."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<ClipboardListIcon aria-hidden="true" />}
              title="No requests assigned to you yet"
              description="When admin approves a customer request and assigns it to you, it appears here so you can confirm the pickup schedule. Requests assigned to other operators are never shown."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRefresh}
                  loading={listQuery.isFetching}
                >
                  {!listQuery.isFetching ? (
                    <RefreshCwIcon aria-hidden="true" />
                  ) : null}
                  Refresh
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
    </div>
  );
}
