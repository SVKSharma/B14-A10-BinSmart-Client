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
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  ADMIN_REQUEST_PAGE_LIMIT,
  ADMIN_REQUEST_SORT_OPTIONS,
  DEFAULT_ADMIN_REQUESTS_QUERY,
  adminRequestSortOptionValue,
  adminRequestsQueryToFilters,
  buildAdminRequestsQueryString,
  isAdminRequestSortField,
  parseAdminRequestSortOptionValue,
  parseAdminRequestsQuery,
  type AdminRequestPaymentStatusFilter,
  type AdminRequestSortField,
  type AdminRequestStatusFilter,
  type AdminRequestSummary,
  type AdminRequestsQueryState,
  type RequestPaymentStatus,
} from "@/lib/admin-requests";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_META,
  getPaymentStatusMeta,
} from "@/lib/request-status";
import { pickupTimeSlotLabel } from "@/lib/customer-requests";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAdminRequestsList } from "@/hooks/use-admin-requests";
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
  ADMIN_REQUEST_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_FILTER_OPTIONS: Array<{
  value: AdminRequestStatusFilter;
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

const PAYMENT_FILTER_OPTIONS: Array<{
  value: AdminRequestPaymentStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All payments" },
  ...(["UNPAID", "PENDING", "PAID", "FAILED"] as RequestPaymentStatus[]).map(
    (status) => ({ value: status, label: getPaymentStatusMeta(status).label }),
  ),
];

const PAYMENT_FILTER_LABELS: Record<string, string> = Object.fromEntries(
  PAYMENT_FILTER_OPTIONS.map((option) => [option.value, option.label]),
);

function requestFeeLabel(request: AdminRequestSummary): string {
  return request.finalFeePoisha !== null ? "Final fee" : "Estimated fee";
}

function requestFeeValue(request: AdminRequestSummary): string {
  return formatTakaFromPoisha(
    request.finalFeePoisha ?? request.estimatedFeePoisha,
  );
}

/**
 * Admin request review list at `/admin/requests`.
 *
 * Search (request number or customer name), status and payment filters, sort
 * and page live in the URL so refresh, back/forward and shared links restore
 * the same view. All searching, filtering, sorting and pagination run on the
 * server; admin access is enforced by the shell and API.
 */
export function AdminRequestsManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseAdminRequestsQuery(searchParams);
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

  function navigate(patch: Partial<AdminRequestsQueryState>) {
    const next: AdminRequestsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildAdminRequestsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: AdminRequestsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildAdminRequestsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useAdminRequestsList(
    adminRequestsQueryToFilters(query),
  );

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: ADMIN_REQUEST_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.paymentStatus !== "all" ||
    query.sortBy !== DEFAULT_ADMIN_REQUESTS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_ADMIN_REQUESTS_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_ADMIN_REQUESTS_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!isAdminRequestSortField(sortBy)) return;
    const nextSortBy: AdminRequestSortField = sortBy;
    navigate({ sortBy: nextSortBy, sortOrder, page: 1 });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseAdminRequestSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.adminRequests.all(),
    });
  }

  const columns: DataTableColumn<AdminRequestSummary>[] = [
    {
      id: "request",
      header: "Request",
      cell: (request) => (
        <span className="block min-w-0">
          <Link
            href={`/admin/requests/${request.id}`}
            data-slot="admin-request-row-open"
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
        <span className="block text-xs leading-relaxed">
          <span className="metric block font-medium whitespace-nowrap text-foreground">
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
      id: "operator",
      header: "Operator",
      cell: (request) => (
        <span className="block min-w-0 text-xs leading-relaxed">
          {request.operator ? (
            <span className="block font-medium break-words text-foreground">
              {request.operator.name}
            </span>
          ) : (
            <span className="text-muted-foreground">Unassigned</span>
          )}
          <span className="block text-muted-foreground">
            {request.serviceArea.name}, {request.serviceArea.city}
          </span>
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
          href={`/admin/requests/${request.id}`}
          aria-label={`Review request ${request.requestNumber}`}
          data-slot="admin-request-row-view"
          data-request-id={request.id}
          className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
        >
          <EyeIcon aria-hidden="true" />
        </Link>
      ),
    },
  ];

  function renderMobileRow(request: AdminRequestSummary) {
    return (
      <div data-admin-request-card={request.id} className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/admin/requests/${request.id}`}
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
              {formatDhakaDate(request.preferredDate)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {pickupTimeSlotLabel(request.preferredTimeSlot)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Operator</dt>
            <dd className="mt-0.5 break-words text-foreground">
              {request.operator ? request.operator.name : "Unassigned"}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {request.serviceArea.name}, {request.serviceArea.city}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Requested</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Last updated</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDateTime(request.updatedAt)}
            </dd>
          </div>
        </dl>
        <Link
          href={`/admin/requests/${request.id}`}
          aria-label={`Review request ${request.requestNumber}`}
          data-slot="admin-request-card-view"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full",
          )}
        >
          <EyeIcon aria-hidden="true" />
          Review request
        </Link>
      </div>
    );
  }

  return (
    <div data-slot="admin-requests" className="space-y-6">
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
        title="Review pickup requests."
        description="Search by request number or customer name, filter by request or payment status, and open any request to approve and assign an operator, reassign, reject or cancel it before collection."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10"
            onClick={handleRefresh}
            loading={listQuery.isFetching && !isNavigating}
            data-slot="admin-requests-refresh"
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
          <span aria-live="polite" data-slot="admin-requests-summary">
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
              data-slot="admin-requests-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="admin-request-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search request number or customer name"
          label="Search requests by request number or customer name"
          disabled={initialLoading}
        />

        <FilterControl label="Status">
          <Select
            value={query.status}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in STATUS_FILTER_LABELS)) return;
              navigate({
                status: raw as AdminRequestStatusFilter,
                page: 1,
              });
            }}
            items={STATUS_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter requests by status"
              data-slot="admin-request-status-filter"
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

        <FilterControl label="Payment">
          <Select
            value={query.paymentStatus}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in PAYMENT_FILTER_LABELS)) return;
              navigate({
                paymentStatus: raw as AdminRequestPaymentStatusFilter,
                page: 1,
              });
            }}
            items={PAYMENT_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter requests by payment status"
              data-slot="admin-request-payment-filter"
              className="h-10 min-w-40"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {PAYMENT_FILTER_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterControl>

        <FilterControl label="Sort">
          <Select
            value={adminRequestSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort requests"
              data-slot="admin-request-sort"
              className="h-10 min-w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {ADMIN_REQUEST_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh the request queue. Showing the last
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
        caption="All customer pickup requests, newest first unless sorted otherwise"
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
              title="We couldn't load the request queue"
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
              description="Try a different request number, customer name, status, payment status or sort order, or clear the filters to see every request."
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
              description="Customer pickup requests appear here as soon as they are submitted. Open any request to review it, assign an active operator, reject it or cancel it before collection."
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
