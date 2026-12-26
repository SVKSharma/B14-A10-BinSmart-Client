"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  ClipboardListIcon,
  EyeIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  TruckIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDate,
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  CUSTOMER_REQUEST_PAGE_LIMIT,
  CUSTOMER_REQUEST_SORT_OPTIONS,
  DEFAULT_CUSTOMER_REQUESTS_QUERY,
  buildCustomerRequestsQueryString,
  customerRequestSortOptionValue,
  customerRequestsQueryToFilters,
  isCustomerRequestSortField,
  parseCustomerRequestSortOptionValue,
  parseCustomerRequestsQuery,
  pickupTimeSlotLabel,
  type CustomerRequestSortField,
  type CustomerRequestStatusFilter,
  type CustomerRequestSummary,
  type CustomerRequestsQueryState,
} from "@/lib/customer-requests";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
} from "@/lib/request-status";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCustomerRequestsList } from "@/hooks/use-customer-requests";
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
  CUSTOMER_REQUEST_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_FILTER_OPTIONS: Array<{
  value: CustomerRequestStatusFilter;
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

function requestFeeLabel(request: CustomerRequestSummary): string {
  return request.finalFeePoisha !== null ? "Final fee" : "Estimated fee";
}

function requestFeeValue(request: CustomerRequestSummary): string {
  return formatTakaFromPoisha(
    request.finalFeePoisha ?? request.estimatedFeePoisha,
  );
}

/**
 * Customer "My requests" list at `/dashboard/requests`.
 *
 * Search (request number), status filter, sort (request date or pickup date)
 * and page live in the URL so refresh, back/forward and shared links restore
 * the same view. Search, filtering, sorting and pagination run on the server;
 * only the customer's own requests are ever returned by the API.
 */
export function CustomerRequestsManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseCustomerRequestsQuery(searchParams);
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

  function navigate(patch: Partial<CustomerRequestsQueryState>) {
    const next: CustomerRequestsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildCustomerRequestsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: CustomerRequestsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildCustomerRequestsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useCustomerRequestsList(
    customerRequestsQueryToFilters(query),
  );

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: CUSTOMER_REQUEST_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_CUSTOMER_REQUESTS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_CUSTOMER_REQUESTS_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_CUSTOMER_REQUESTS_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!isCustomerRequestSortField(sortBy)) return;
    const nextSortBy: CustomerRequestSortField = sortBy;
    navigate({ sortBy: nextSortBy, sortOrder, page: 1 });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseCustomerRequestSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.customerRequests.all(),
    });
  }

  const columns: DataTableColumn<CustomerRequestSummary>[] = [
    {
      id: "request",
      header: "Request",
      cell: (request) => (
        <span className="min-w-0">
          <Link
            href={`/dashboard/requests/${request.id}`}
            data-slot="customer-request-row-open"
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
      id: "preferredDate",
      header: "Pickup",
      sortable: true,
      cell: (request) => (
        <span className="block text-xs leading-relaxed">
          <span className="metric block font-medium text-foreground">
            {formatDhakaDate(request.preferredDate)}
          </span>
          <span className="block text-muted-foreground">
            {pickupTimeSlotLabel(request.preferredTimeSlot)}
          </span>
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
        <span className="metric inline-flex flex-col items-end gap-0.5">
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
      id: "createdAt",
      header: "Requested",
      sortable: true,
      cell: (request) => (
        <time
          dateTime={request.createdAt}
          className="metric text-xs whitespace-nowrap text-muted-foreground"
        >
          {formatDhakaDate(request.createdAt)}
        </time>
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
          href={`/dashboard/requests/${request.id}`}
          aria-label={`View request ${request.requestNumber}`}
          data-slot="customer-request-row-view"
          data-request-id={request.id}
          className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
        >
          <EyeIcon aria-hidden="true" />
        </Link>
      ),
    },
  ];

  function renderMobileRow(request: CustomerRequestSummary) {
    return (
      <div data-request-card={request.id} className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/dashboard/requests/${request.id}`}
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
        <div className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Preferred pickup</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.preferredDate)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {pickupTimeSlotLabel(request.preferredTimeSlot)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Requested</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.createdAt)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              Updated {formatDhakaDateTime(request.updatedAt)}
            </dd>
          </div>
        </dl>
        <Link
          href={`/dashboard/requests/${request.id}`}
          aria-label={`View request ${request.requestNumber}`}
          data-slot="customer-request-card-view"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full",
          )}
        >
          <EyeIcon aria-hidden="true" />
          View details
        </Link>
      </div>
    );
  }

  return (
    <div data-slot="customer-requests" className="space-y-6">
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
        title="Your pickup requests."
        description="Search by request number, filter by status, sort by request or pickup date, and open any request to follow its timeline, collection details and recycling summary. You can cancel a request yourself only before collection starts."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              data-slot="customer-requests-refresh"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/dashboard/request-pickup"
              data-slot="customer-requests-new"
              className={cn(buttonVariants({ size: "sm" }), "h-10")}
            >
              <PlusIcon aria-hidden="true" />
              Request pickup
            </Link>
          </>
        }
      />

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="customer-requests-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} request${meta.total === 1 ? "" : "s"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading requests…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="customer-requests-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="customer-request-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search request number (e.g. BS-2026-…)"
          label="Search requests by request number"
          disabled={initialLoading}
        />

        <FilterControl label="Status">
          <Select
            value={query.status}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in STATUS_FILTER_LABELS)) return;
              navigate({
                status: raw as CustomerRequestStatusFilter,
                page: 1,
              });
            }}
            items={STATUS_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter requests by status"
              data-slot="customer-request-status-filter"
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
            value={customerRequestSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort requests"
              data-slot="customer-request-sort"
              className="h-10 min-w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {CUSTOMER_REQUEST_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh your requests. Showing the last loaded
              results.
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
        caption="Your pickup requests, newest first unless sorted otherwise"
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
              title="We couldn't load your requests"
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
              title="This page has no requests"
              description={`Your current view has ${formatCount(meta.total)} request${meta.total === 1 ? "" : "s"} across fewer pages.`}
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
              title="No requests match these filters"
              description="Try a different request number, status or sort order, or clear the filters to see every request you've submitted."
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
              title="No pickup requests yet"
              description="When you submit a waste pickup request it appears here with its status, preferred pickup window, estimated fee and a link to the full timeline."
              action={
                <Link
                  href="/dashboard/request-pickup"
                  className={cn(buttonVariants({ size: "sm" }))}
                >
                  <TruckIcon aria-hidden="true" />
                  Request your first pickup
                </Link>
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
