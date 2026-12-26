"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  EyeIcon,
  RecycleIcon,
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
  formatDhakaDateTime,
  formatKgFromGrams,
} from "@/lib/format";
import {
  DEFAULT_OPERATOR_RECYCLING_QUERY,
  OPERATOR_RECYCLING_PAGE_LIMIT,
  OPERATOR_RECYCLING_SEARCH_MAX,
  OPERATOR_RECYCLING_SORT_OPTIONS,
  OPERATOR_RECYCLING_STATUSES,
  buildOperatorRecyclingQueryString,
  isOperatorRecyclingSortField,
  operatorRecyclingQueryToFilters,
  parseOperatorRecyclingQuery,
  parseRecyclingSortOptionValue,
  recyclingSortOptionValue,
  type OperatorRecyclingSortField,
  type OperatorRecyclingStatusFilter,
  type OperatorRecyclingSummary,
  type OperatorRecyclingQueryState,
} from "@/lib/recycling";
import { REQUEST_STATUS_META } from "@/lib/request-status";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useOperatorRecyclingList } from "@/hooks/use-operator-recycling";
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
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";

const SORT_OPTION_LABELS: Record<string, string> = Object.fromEntries(
  OPERATOR_RECYCLING_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_FILTER_OPTIONS: Array<{
  value: OperatorRecyclingStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All paid & completed" },
  ...OPERATOR_RECYCLING_STATUSES.map((status) => ({
    value: status,
    label: REQUEST_STATUS_META[status].label,
  })),
];

const STATUS_FILTER_LABELS: Record<string, string> = Object.fromEntries(
  STATUS_FILTER_OPTIONS.map((option) => [option.value, option.label]),
);

function progressMeta(summary: OperatorRecyclingSummary): {
  label: string;
  tone: StatusTone;
} {
  if (summary.status === "COMPLETED") {
    return { label: "Completed", tone: "success" };
  }
  if (summary.pendingItemCount === 0) {
    return { label: "Ready to complete", tone: "info" };
  }
  return {
    label:
      summary.processedItemCount > 0
        ? "Recycling in progress"
        : "Awaiting recycling",
    tone: "warning",
  };
}

function actionLabel(summary: OperatorRecyclingSummary): string {
  if (summary.status === "COMPLETED") return "View record";
  if (summary.pendingItemCount === 0) return "Complete request";
  if (summary.processedItemCount > 0) return "Continue recycling";
  return "Record recycling";
}

/**
 * Operator recycling queue at `/operator/recycling`.
 *
 * Lists only own `PAID` and `COMPLETED` requests with per-item progress.
 * Search (request number, customer name or pickup address), lifecycle filter,
 * sort and page live in the URL and run on the server.
 */
export function OperatorRecyclingManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseOperatorRecyclingQuery(searchParams);
  const [searchState, setSearchState] = useState({
    input: query.q,
    syncedQ: query.q,
  });

  if (searchState.syncedQ !== query.q) {
    const keepInput =
      searchState.input.trim().slice(0, OPERATOR_RECYCLING_SEARCH_MAX) ===
      query.q;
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

  function navigate(patch: Partial<OperatorRecyclingQueryState>) {
    const next: OperatorRecyclingQueryState = { ...query, ...patch };
    const href = `${pathname}${buildOperatorRecyclingQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch
      .trim()
      .slice(0, OPERATOR_RECYCLING_SEARCH_MAX);
    if (trimmed === query.q) return;
    const next: OperatorRecyclingQueryState = {
      ...query,
      q: trimmed,
      page: 1,
    };
    startNavigation(() => {
      router.replace(`${pathname}${buildOperatorRecyclingQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useOperatorRecyclingList(
    operatorRecyclingQueryToFilters(query),
  );

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: OPERATOR_RECYCLING_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_OPERATOR_RECYCLING_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_OPERATOR_RECYCLING_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_OPERATOR_RECYCLING_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!isOperatorRecyclingSortField(sortBy)) return;
    navigate({
      sortBy: sortBy as OperatorRecyclingSortField,
      sortOrder,
      page: 1,
    });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseRecyclingSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorRecycling.all(),
    });
  }

  const columns: DataTableColumn<OperatorRecyclingSummary>[] = [
    {
      id: "request",
      header: "Request",
      cell: (summary) => (
        <span className="block min-w-0">
          <Link
            href={`/operator/recycling/${summary.id}`}
            data-slot="operator-recycling-row-open"
            data-request-id={summary.id}
            className="metric rounded-sm text-sm font-semibold text-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            {summary.requestNumber}
          </Link>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {summary.customer.name} · {summary.customer.phone}
          </span>
        </span>
      ),
    },
    {
      id: "progress",
      header: "Item progress",
      cell: (summary) => {
        const percent =
          summary.itemCount > 0
            ? Math.round(
                (summary.processedItemCount / summary.itemCount) * 100,
              )
            : 0;
        return (
          <span className="block min-w-32">
            <span className="metric block text-sm font-medium text-foreground">
              {formatCount(summary.processedItemCount)} /{" "}
              {formatCount(summary.itemCount)} processed
            </span>
            <span
              aria-hidden="true"
              className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-muted"
            >
              <span
                className={cn(
                  "block h-full rounded-full",
                  summary.status === "COMPLETED"
                    ? "bg-primary"
                    : "bg-clay",
                )}
                style={{ width: `${percent}%` }}
              />
            </span>
            <span className="mt-1 block text-[11px] text-muted-foreground">
              {summary.pendingItemCount === 0
                ? "All categories processed"
                : `${formatCount(summary.pendingItemCount)} pending`}
            </span>
          </span>
        );
      },
    },
    {
      id: "actual",
      header: "Collected",
      numeric: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (summary) => (
        <span className="metric text-sm text-foreground">
          {formatKgFromGrams(summary.totalActualGrams)}
        </span>
      ),
    },
    {
      id: "recyclable",
      header: "Recyclable",
      numeric: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (summary) => (
        <span className="metric text-sm text-foreground">
          {formatKgFromGrams(summary.totalRecyclableGrams)}
        </span>
      ),
    },
    {
      id: "nonRecyclable",
      header: "Non-recyclable",
      numeric: true,
      headerClassName: "text-right",
      className: "text-right",
      cell: (summary) => (
        <span className="metric text-sm text-foreground">
          {formatKgFromGrams(summary.totalNonRecyclableGrams)}
        </span>
      ),
    },
    {
      id: "paidAt",
      header: "Paid",
      sortable: true,
      cell: (summary) => (
        <span className="metric block text-xs whitespace-nowrap text-foreground">
          {summary.paidAt ? formatDhakaDateTime(summary.paidAt) : "—"}
        </span>
      ),
    },
    {
      id: "status",
      header: "Recycling status",
      cell: (summary) => {
        const status = progressMeta(summary);
        return (
          <span className="flex min-w-0 flex-col items-start gap-1">
            <StatusBadge
              tone={status.tone}
              icon={
                summary.status === "COMPLETED" ? (
                  <CircleCheckIcon aria-hidden="true" />
                ) : (
                  <RecycleIcon aria-hidden="true" />
                )
              }
            >
              {status.label}
            </StatusBadge>
            {summary.completedAt ? (
              <span className="metric text-[11px] text-muted-foreground">
                Completed {formatDhakaDateTime(summary.completedAt)}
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
      cell: (summary) => (
        <Link
          href={`/operator/recycling/${summary.id}`}
          aria-label={`${actionLabel(summary)} for ${summary.requestNumber}`}
          className={cn(
            buttonVariants({
              variant: summary.status === "COMPLETED" ? "outline" : "default",
              size: "sm",
            }),
          )}
        >
          {summary.status === "COMPLETED" ? (
            <EyeIcon aria-hidden="true" />
          ) : (
            <RecycleIcon aria-hidden="true" />
          )}
          {actionLabel(summary)}
        </Link>
      ),
    },
  ];

  function renderMobileRow(summary: OperatorRecyclingSummary) {
    const status = progressMeta(summary);
    return (
      <div data-recycling-card={summary.id} className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/operator/recycling/${summary.id}`}
              className="metric rounded-sm text-sm font-semibold text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {summary.requestNumber}
            </Link>
            <p className="mt-0.5 text-xs break-words text-muted-foreground">
              {summary.customer.name} · {summary.customer.phone}
            </p>
          </div>
          <StatusBadge
            tone={status.tone}
            icon={
              summary.status === "COMPLETED" ? (
                <CircleCheckIcon aria-hidden="true" />
              ) : (
                <RecycleIcon aria-hidden="true" />
              )
            }
            className="shrink-0"
          >
            {status.label}
          </StatusBadge>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="metric font-medium text-foreground">
              {formatCount(summary.processedItemCount)} /{" "}
              {formatCount(summary.itemCount)} categories processed
            </span>
            <span className="metric text-muted-foreground">
              {formatKgFromGrams(summary.totalActualGrams)} collected
            </span>
          </div>
          <span
            aria-hidden="true"
            className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <span
              className={cn(
                "block h-full rounded-full",
                summary.status === "COMPLETED" ? "bg-primary" : "bg-clay",
              )}
              style={{
                width: `${
                  summary.itemCount > 0
                    ? Math.round(
                        (summary.processedItemCount / summary.itemCount) * 100,
                      )
                    : 0
                }%`,
              }}
            />
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Recyclable</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatKgFromGrams(summary.totalRecyclableGrams)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Non-recyclable</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatKgFromGrams(summary.totalNonRecyclableGrams)}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-muted-foreground">
              {summary.completedAt ? "Completed" : "Paid"}
            </dt>
            <dd className="metric mt-0.5 text-foreground">
              {summary.completedAt
                ? formatDhakaDateTime(summary.completedAt)
                : summary.paidAt
                  ? formatDhakaDateTime(summary.paidAt)
                  : "—"}
            </dd>
          </div>
        </dl>

        <Link
          href={`/operator/recycling/${summary.id}`}
          className={cn(
            buttonVariants({
              variant: summary.status === "COMPLETED" ? "outline" : "default",
              size: "sm",
            }),
            "w-full",
          )}
        >
          {summary.status === "COMPLETED" ? (
            <EyeIcon aria-hidden="true" />
          ) : (
            <RecycleIcon aria-hidden="true" />
          )}
          {actionLabel(summary)}
        </Link>
      </div>
    );
  }

  return (
    <div data-slot="operator-recycling" className="space-y-6">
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
        title="Recycling desk."
        description="Paid requests assigned to you, with per-category progress. Open a paid request to record recyclable and non-recyclable weights, choose an active recycling centre and mark the request completed when every category is processed."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              data-slot="operator-recycling-refresh"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/operator/requests"
              data-slot="operator-recycling-requests-link"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-10",
              )}
            >
              <ClipboardListIcon aria-hidden="true" />
              Assigned requests
            </Link>
          </>
        }
      />

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="operator-recycling-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} paid request${meta.total === 1 ? "" : "s"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading recycling queue…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="operator-recycling-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="operator-recycling-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value
              .trim()
              .slice(0, OPERATOR_RECYCLING_SEARCH_MAX);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search request, customer or address"
          label="Search recycling requests by request number, customer name or pickup address"
          disabled={initialLoading}
        />

        <FilterControl label="Lifecycle">
          <Select
            value={query.status}
            onValueChange={(value) => {
              const raw = String(value ?? "");
              if (!(raw in STATUS_FILTER_LABELS)) return;
              navigate({
                status: raw as OperatorRecyclingStatusFilter,
                page: 1,
              });
            }}
            items={STATUS_FILTER_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Filter recycling requests by lifecycle status"
              data-slot="operator-recycling-status-filter"
              className="h-10 min-w-48"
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
            value={recyclingSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort recycling requests"
              data-slot="operator-recycling-sort"
              className="h-10 min-w-52"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {OPERATOR_RECYCLING_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh your recycling queue. Showing the last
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
        rowKey={(summary) => summary.id}
        caption="Your paid and completed pickup requests with recycling progress"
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
              title="We couldn't load your recycling queue"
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
              title="This page has no recycling requests"
              description={`Your current view has ${formatCount(meta.total)} paid request${meta.total === 1 ? "" : "s"} across fewer pages.`}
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
              title="No recycling requests match these filters"
              description="Try a different request number, customer name, address, lifecycle filter or sort order, or clear the filters to see every paid and completed request assigned to you."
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
              icon={<RecycleIcon aria-hidden="true" />}
              title="No paid requests ready for recycling"
              description="Requests appear here after the customer's payment is verified by the server. Record the collection and confirm the final fee from your assigned requests first."
              action={
                <Link
                  href="/operator/requests"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  <ClipboardListIcon aria-hidden="true" />
                  Assigned requests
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
