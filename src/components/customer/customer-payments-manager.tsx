"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  ClipboardListIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  WalletIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDate,
  formatDhakaDateTime,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  CUSTOMER_PAYMENT_PAGE_LIMIT,
  CUSTOMER_PAYMENT_SEARCH_MAX,
  CUSTOMER_PAYMENT_SORT_OPTIONS,
  DEFAULT_CUSTOMER_PAYMENTS_QUERY,
  PAYMENT_ATTEMPT_STATUSES,
  buildCustomerPaymentsQueryString,
  customerPaymentSortOptionValue,
  customerPaymentsQueryToFilters,
  formatPaymentMethod,
  getPaymentAttemptStatusMeta,
  isCustomerPaymentSortField,
  parseCustomerPaymentSortOptionValue,
  parseCustomerPaymentsQuery,
  paymentEventDate,
  paymentEventDateLabel,
  paymentFailureMessage,
  type CustomerPaymentSortField,
  type CustomerPaymentStatusFilter,
  type CustomerPaymentSummary,
  type CustomerPaymentsQueryState,
} from "@/lib/payments";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCustomerPaymentsList } from "@/hooks/use-payments";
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
import { PaymentAttemptStatusBadge } from "@/components/customer/payment-badges";
import { PaymentDetailDialog } from "@/components/customer/payment-detail-dialog";

const SORT_OPTION_LABELS: Record<string, string> = Object.fromEntries(
  CUSTOMER_PAYMENT_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_FILTER_OPTIONS: Array<{
  value: CustomerPaymentStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  ...PAYMENT_ATTEMPT_STATUSES.map((status) => ({
    value: status,
    label: getPaymentAttemptStatusMeta(status).label,
  })),
];

const STATUS_FILTER_LABELS: Record<string, string> = Object.fromEntries(
  STATUS_FILTER_OPTIONS.map((option) => [option.value, option.label]),
);

/**
 * Customer payment history at `/dashboard/payments`.
 *
 * Search (request number or transaction ID), attempt-status filter, sort
 * (attempt date or amount) and page live in the URL so refresh, back/forward
 * and shared links restore the same view. Everything is server-filtered and
 * scoped to the signed-in customer; responses never include checkout URLs,
 * provider sessions or raw gateway payloads.
 */
export function CustomerPaymentsManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseCustomerPaymentsQuery(searchParams);
  const [searchState, setSearchState] = useState({
    input: query.q,
    syncedQ: query.q,
  });

  // Adjust the text field when the URL changes from outside the input
  // (back/forward, Clear filters) while keeping a trailing space the user is
  // still typing. Documented React pattern: adjust state during render.
  if (searchState.syncedQ !== query.q) {
    const keepInput =
      searchState.input.trim().slice(0, CUSTOMER_PAYMENT_SEARCH_MAX) === query.q;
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

  function navigate(patch: Partial<CustomerPaymentsQueryState>) {
    const next: CustomerPaymentsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildCustomerPaymentsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, CUSTOMER_PAYMENT_SEARCH_MAX);
    if (trimmed === query.q) return;
    const next: CustomerPaymentsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildCustomerPaymentsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useCustomerPaymentsList(
    customerPaymentsQueryToFilters(query),
  );

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: CUSTOMER_PAYMENT_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_CUSTOMER_PAYMENTS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_CUSTOMER_PAYMENTS_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_CUSTOMER_PAYMENTS_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!isCustomerPaymentSortField(sortBy)) return;
    const nextSortBy: CustomerPaymentSortField = sortBy;
    navigate({ sortBy: nextSortBy, sortOrder, page: 1 });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseCustomerPaymentSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.customerPayments.all(),
    });
  }

  const columns: DataTableColumn<CustomerPaymentSummary>[] = [
    {
      id: "request",
      header: "Request",
      cell: (payment) => (
        <span className="min-w-0">
          <Link
            href={`/dashboard/requests/${payment.requestId}`}
            data-slot="customer-payment-row-request"
            data-request-id={payment.requestId}
            className="metric rounded-sm text-sm font-semibold text-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {payment.requestNumber}
          </Link>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {payment.providerLabel}
          </span>
        </span>
      ),
    },
    {
      id: "tranId",
      header: "Transaction ID",
      cell: (payment) => (
        <span className="metric block max-w-52 text-xs break-all text-foreground">
          {payment.tranId}
        </span>
      ),
    },
    {
      id: "amountPoisha",
      header: "Amount",
      numeric: true,
      sortable: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (payment) => (
        <span className="metric inline-flex flex-col items-end gap-0.5">
          <span className="text-sm font-medium text-foreground">
            {formatTakaFromPoisha(payment.amountPoisha)}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {payment.currency}
          </span>
        </span>
      ),
    },
    {
      id: "method",
      header: "Method",
      cell: (payment) => (
        <span className="text-sm text-foreground">
          {formatPaymentMethod(payment.method)}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Payment date",
      sortable: true,
      cell: (payment) => (
        <span className="block text-xs leading-relaxed">
          <time
            dateTime={paymentEventDate(payment)}
            className="metric block whitespace-nowrap text-foreground"
          >
            {formatDhakaDateTime(paymentEventDate(payment))}
          </time>
          <span className="block text-[11px] text-muted-foreground">
            {paymentEventDateLabel(payment)}
          </span>
        </span>
      ),
    },
    {
      id: "status",
      header: "Payment status",
      cell: (payment) => {
        const failure = paymentFailureMessage(payment.failureCode);
        return (
          <span className="flex min-w-0 flex-col items-start gap-1">
            <PaymentAttemptStatusBadge status={payment.status} />
            {failure ? (
              <span className="block max-w-52 text-[11px] leading-snug text-muted-foreground">
                {failure}
              </span>
            ) : null}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      hideOnMobile: true,
      cell: (payment) => (
        <PaymentDetailDialog payment={payment} triggerVariant="icon" />
      ),
    },
  ];

  function renderMobileRow(payment: CustomerPaymentSummary) {
    const failure = paymentFailureMessage(payment.failureCode);
    return (
      <div data-payment-card={payment.id} className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/dashboard/requests/${payment.requestId}`}
              className="metric rounded-sm text-sm font-semibold text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {payment.requestNumber}
            </Link>
            <p className="metric mt-0.5 text-xs break-all text-muted-foreground">
              {payment.tranId}
            </p>
          </div>
          <span className="metric shrink-0 text-right">
            <span className="block text-sm font-medium text-foreground">
              {formatTakaFromPoisha(payment.amountPoisha)}
            </span>
            <span className="block text-[10px] text-muted-foreground uppercase">
              {payment.currency}
            </span>
          </span>
        </div>
        <div className="flex flex-col items-start gap-1">
          <PaymentAttemptStatusBadge status={payment.status} />
          {failure ? (
            <span className="text-[11px] leading-snug text-muted-foreground">
              {failure}
            </span>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Method</dt>
            <dd className="mt-0.5 break-words text-foreground">
              {formatPaymentMethod(payment.method)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {payment.providerLabel}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Payment date</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(paymentEventDate(payment))}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {paymentEventDateLabel(payment)} ·{" "}
              {formatDhakaDateTime(paymentEventDate(payment))}
            </dd>
          </div>
        </dl>
        <PaymentDetailDialog
          payment={payment}
          triggerVariant="button"
          className="w-full"
        />
      </div>
    );
  }

  return (
    <div data-slot="customer-payments" className="space-y-6">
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
        title="Payment history."
        description="Every payment attempt on your pickup requests, newest first unless sorted otherwise. Only server-verified attempts are marked paid; failed and cancelled attempts can be retried from the request page."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              data-slot="customer-payments-refresh"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/dashboard/requests"
              data-slot="customer-payments-requests"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10")}
            >
              <ClipboardListIcon aria-hidden="true" />
              My requests
            </Link>
          </>
        }
      />

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="customer-payments-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} payment attempt${meta.total === 1 ? "" : "s"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading payments…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="customer-payments-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="customer-payment-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, CUSTOMER_PAYMENT_SEARCH_MAX);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search request number or transaction ID"
          label="Search payments by request number or transaction ID"
          disabled={initialLoading}
        />

        <FilterControl label="Status">
          <Select
            value={query.status}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in STATUS_FILTER_LABELS)) return;
              navigate({
                status: raw as CustomerPaymentStatusFilter,
                page: 1,
              });
            }}
            items={STATUS_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter payments by status"
              data-slot="customer-payment-status-filter"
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
            value={customerPaymentSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort payments"
              data-slot="customer-payment-sort"
              className="h-10 min-w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {CUSTOMER_PAYMENT_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh your payments. Showing the last loaded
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
        rowKey={(payment) => payment.id}
        caption="Your payment attempts, newest first unless sorted otherwise"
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
              title="We couldn't load your payments"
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
              title="This page has no payments"
              description={`Your current view has ${formatCount(meta.total)} payment attempt${meta.total === 1 ? "" : "s"} across fewer pages.`}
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
              title="No payments match these filters"
              description="Try a different request number, transaction ID, status or sort order, or clear the filters to see every payment attempt on your account."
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
              icon={<WalletIcon aria-hidden="true" />}
              title="No payment attempts yet"
              description="Once an operator confirms the final fee on a collected request, open that request and click Pay Now. Every attempt, verified payment and retry will appear here with its transaction ID and status."
              action={
                <Link
                  href="/dashboard/requests"
                  className={cn(buttonVariants({ size: "sm" }))}
                >
                  <ClipboardListIcon aria-hidden="true" />
                  Go to my requests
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
