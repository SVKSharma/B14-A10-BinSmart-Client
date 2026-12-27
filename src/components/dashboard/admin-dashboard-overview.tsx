"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDollarSignIcon,
  ClipboardListIcon,
  FactoryIcon,
  InboxIcon,
  MapPinIcon,
  PackageCheckIcon,
  RecycleIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScaleIcon,
  TruckIcon,
  UsersRoundIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/request-status";
import type {
  AdminAreaWiseRow,
  AdminCenterPerformanceRow,
  DashboardStatusCount,
} from "@/lib/analytics";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CategoryDistributionChart,
  MonthlyRequestsChart,
  MonthlyRevenueChart,
  RecyclingBreakdownChart,
  StatusDistributionChart,
} from "@/components/dashboard/admin-charts";

function percentLabel(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "0%";
  const percent = rate * 100;
  return `${percent % 1 === 0 ? percent.toFixed(0) : percent.toFixed(1)}%`;
}

/**
 * Admin dashboard overview at `/admin/dashboard` (Section 27).
 *
 * Every figure comes from `GET /api/admin/dashboard`, aggregated server-side
 * across platform records. Nine KPI cards, the five required charts (monthly
 * requests, monthly revenue, waste category distribution, recycled vs
 * non-recycled with awaiting processing, request status distribution) and the
 * area-wise + centre-performance snapshots render real values only. Loading
 * shows skeletons; errors offer retry; empty data shows honest zero states.
 */
export function AdminDashboardOverview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const dashboardQuery = useAdminDashboard();

  if (!user) return null;

  const navConfig = getRoleNavConfig("admin");
  const accent = ACCENT_STYLES[navConfig.accent];
  const data = dashboardQuery.data;
  const initialLoading = dashboardQuery.isPending && !data;
  const initialError = dashboardQuery.isError && !data;

  const countByStatus = new Map<RequestStatus, number>();
  for (const row of data?.statusDistribution ?? []) {
    countByStatus.set(row.status, Number(row.count ?? 0));
  }
  const statusRows: DashboardStatusCount[] = REQUEST_STATUSES.map((status) => ({
    status,
    count: countByStatus.get(status) ?? 0,
  }));
  const statusTotal = statusRows.reduce((sum, row) => sum + row.count, 0);

  const monthlyRequests = data?.monthlyRequests ?? [];
  const requestsInWindow = monthlyRequests.reduce(
    (sum, point) => sum + point.count,
    0,
  );

  const monthlyRevenue = data?.monthlyRevenue ?? [];
  const revenueInWindow = monthlyRevenue.reduce(
    (sum, point) => sum + point.amountPoisha,
    0,
  );

  const categoryDistribution = data?.categoryDistribution ?? [];

  const breakdown = data?.recyclingBreakdown ?? {
    processedGrams: 0,
    recyclableGrams: 0,
    nonRecyclableGrams: 0,
    awaitingProcessingGrams: 0,
  };
  const collectedByOutcome =
    breakdown.recyclableGrams +
    breakdown.nonRecyclableGrams +
    breakdown.awaitingProcessingGrams;

  const areaWise = data?.areaWise ?? [];
  const centerPerformance = data?.centerPerformance ?? [];

  const cards: Array<{
    label: string;
    value: string;
    hint: string;
    icon: ReactNode;
    tone: "neutral" | "clay" | "sky" | "signal" | "primary";
  }> = [
    {
      label: "Total customers",
      value: formatCount(data?.cards.totalCustomers),
      hint: "Customers registered on Bin Smart",
      icon: <UsersRoundIcon aria-hidden="true" />,
      tone: "sky",
    },
    {
      label: "Total operators",
      value: formatCount(data?.cards.totalOperators),
      hint: `${formatCount(data?.cards.activeOperators)} active operator${data?.cards.activeOperators === 1 ? "" : "s"} right now`,
      icon: <UsersRoundIcon aria-hidden="true" />,
      tone: "clay",
    },
    {
      label: "Total collection requests",
      value: formatCount(data?.cards.totalRequests),
      hint: "Every pickup request ever submitted",
      icon: <ClipboardListIcon aria-hidden="true" />,
      tone: "neutral",
    },
    {
      label: "Pending requests",
      value: formatCount(data?.cards.pendingRequests),
      hint: "Waiting for review or pickup scheduling",
      icon: <InboxIcon aria-hidden="true" />,
      tone: "clay",
    },
    {
      label: "Scheduled pickups",
      value: formatCount(data?.cards.scheduledPickups),
      hint: "Pickup slots confirmed with customers",
      icon: <TruckIcon aria-hidden="true" />,
      tone: "sky",
    },
    {
      label: "Completed requests",
      value: formatCount(data?.cards.completedRequests),
      hint: "Paid, recycled and closed",
      icon: <CircleCheckIcon aria-hidden="true" />,
      tone: "signal",
    },
    {
      label: "Total waste collected",
      value: formatKgFromGrams(data?.cards.totalWasteCollectedGrams),
      hint: "Actual weight recorded at pickup",
      icon: <ScaleIcon aria-hidden="true" />,
      tone: "primary",
    },
    {
      label: "Total recycled waste",
      value: formatKgFromGrams(data?.cards.totalRecycledGrams),
      hint: "Processed recyclable weight across all centres",
      icon: <RecycleIcon aria-hidden="true" />,
      tone: "signal",
    },
    {
      label: "Total revenue",
      value: formatTakaFromPoisha(data?.cards.totalRevenuePoisha),
      hint: "Verified successful payments only",
      icon: <CircleDollarSignIcon aria-hidden="true" />,
      tone: "primary",
    },
  ];

  const areaColumns: DataTableColumn<AdminAreaWiseRow>[] = [
    {
      id: "area",
      header: "Service area",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">{row.city}</p>
        </div>
      ),
    },
    {
      id: "requestCount",
      header: "Requests",
      numeric: true,
      cell: (row) => formatCount(row.requestCount),
    },
    {
      id: "collectedRequests",
      header: "Collected",
      numeric: true,
      cell: (row) => formatCount(row.collectedRequests),
    },
    {
      id: "collectedGrams",
      header: "Waste collected",
      numeric: true,
      cell: (row) => formatKgFromGrams(row.collectedGrams),
    },
    {
      id: "revenuePoisha",
      header: "Revenue",
      numeric: true,
      cell: (row) => formatTakaFromPoisha(row.revenuePoisha),
    },
  ];

  const centerColumns: DataTableColumn<AdminCenterPerformanceRow>[] = [
    {
      id: "center",
      header: "Recycling centre",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-foreground">{row.name}</p>
          <p className="text-xs text-muted-foreground">
            {row.address ?? "Address not set"}
          </p>
        </div>
      ),
    },
    {
      id: "processedItems",
      header: "Items",
      numeric: true,
      cell: (row) => formatCount(row.processedItemCount),
    },
    {
      id: "processedRequests",
      header: "Requests",
      numeric: true,
      cell: (row) => formatCount(row.processedRequestCount),
    },
    {
      id: "processedGrams",
      header: "Processed",
      numeric: true,
      cell: (row) => formatKgFromGrams(row.processedGrams),
    },
    {
      id: "recyclableGrams",
      header: "Recyclable",
      numeric: true,
      cell: (row) => formatKgFromGrams(row.recyclableGrams),
    },
    {
      id: "recyclableRate",
      header: "Recyclable rate",
      numeric: true,
      cell: (row) => percentLabel(row.recyclableRate),
    },
  ];

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.adminDashboard.all(),
    });
  }

  return (
    <div data-slot="admin-dashboard" className="space-y-6">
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
        title="City operations, live."
        description="Platform-wide totals from real customer requests, verified payments and centre recycling records — city coverage, monthly trends and where every request stands."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={dashboardQuery.isFetching}
              data-slot="admin-dashboard-refresh"
            >
              {!dashboardQuery.isFetching ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/admin/requests"
              data-slot="admin-dashboard-requests-link"
              className={cn(buttonVariants({ size: "sm" }), "h-10")}
            >
              <ClipboardListIcon aria-hidden="true" />
              Requests
            </Link>
          </>
        }
      />

      {initialError ? (
        <EmptyState
          icon={
            <CircleAlertIcon
              aria-hidden="true"
              className="text-destructive"
            />
          }
          title="We couldn't load the dashboard"
          description={getApiErrorMessage(
            dashboardQuery.error,
            "Please check your connection and try again.",
          )}
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => void dashboardQuery.refetch()}
              loading={dashboardQuery.isFetching}
            >
              {!dashboardQuery.isFetching ? (
                <RotateCcwIcon aria-hidden="true" />
              ) : null}
              Try again
            </Button>
          }
        />
      ) : (
        <>
          {dashboardQuery.isError && data ? (
            <FormAlert tone="error">
              <span className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  We couldn&apos;t refresh the dashboard. Showing the last
                  loaded figures.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => void dashboardQuery.refetch()}
                  loading={dashboardQuery.isFetching}
                >
                  {!dashboardQuery.isFetching ? (
                    <RotateCcwIcon aria-hidden="true" />
                  ) : null}
                  Try again
                </Button>
              </span>
            </FormAlert>
          ) : null}

          <section
            aria-label="Platform summary"
            data-slot="admin-dashboard-cards"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            {cards.map((card) => (
              <StatCard
                key={card.label}
                label={card.label}
                value={card.value}
                hint={card.hint}
                icon={card.icon}
                tone={card.tone}
                loading={initialLoading}
              />
            ))}
          </section>

          {data ? (
            <p
              data-slot="admin-dashboard-updated"
              className="text-xs text-muted-foreground"
            >
              Figures updated {formatDhakaDateTime(data.generatedAt)} ·{" "}
              {formatCount(data.cards.totalRequests)} requests ·{" "}
              {formatCount(data.cards.totalCustomers)} customers
            </p>
          ) : null}

          <div className="grid gap-4 xl:grid-cols-2">
            <ChartFrame
              title="Monthly collection requests"
              description="Requests submitted each month over the last 12 Dhaka months. Hover a bar for the exact count."
              loading={initialLoading}
              heightClassName="h-64"
              headerExtra={
                data ? (
                  <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatCount(requestsInWindow)} in 12 months
                  </span>
                ) : null
              }
              empty={
                !initialLoading && requestsInWindow === 0
                  ? "No collection requests in the last 12 months yet. Requests appear here as customers submit pickups."
                  : undefined
              }
            >
              <MonthlyRequestsChart points={monthlyRequests} />
            </ChartFrame>

            <ChartFrame
              title="Monthly revenue"
              description="Verified successful payments by month over the last 12 Dhaka months. Failed or pending attempts are never counted."
              loading={initialLoading}
              heightClassName="h-64"
              headerExtra={
                data ? (
                  <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatTakaFromPoisha(revenueInWindow)} in 12 months
                  </span>
                ) : null
              }
              empty={
                !initialLoading && revenueInWindow === 0
                  ? "No verified payments in the last 12 months yet. Revenue appears here once payments succeed."
                  : undefined
              }
            >
              <MonthlyRevenueChart points={monthlyRevenue} />
            </ChartFrame>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <ChartFrame
              title="Waste category distribution"
              description="Actual collected weight by saved category snapshot across every collected request."
              loading={initialLoading}
              heightClassName="h-72"
              headerExtra={
                data && categoryDistribution.length > 0 ? (
                  <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatKgFromGrams(
                      categoryDistribution.reduce(
                        (sum, row) => sum + row.actualGrams,
                        0,
                      ),
                    )}
                  </span>
                ) : null
              }
              empty={
                !initialLoading &&
                categoryDistribution.every((row) => row.actualGrams <= 0)
                  ? "No collected waste by category yet. Categories appear once operators record collected weights."
                  : undefined
              }
            >
              <CategoryDistributionChart rows={categoryDistribution} />
            </ChartFrame>

            <ChartFrame
              title="Recycled vs non-recycled waste"
              description={`Processed recyclable and non-recyclable weight, with collected weight still awaiting processing kept separate (${formatKgFromGrams(breakdown.processedGrams)} processed).`}
              loading={initialLoading}
              heightClassName="h-72"
              headerExtra={
                data && collectedByOutcome > 0 ? (
                  <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatKgFromGrams(collectedByOutcome)} collected
                  </span>
                ) : null
              }
              empty={
                !initialLoading && collectedByOutcome === 0
                  ? "No collected waste to break down yet. Recycling outcomes appear here once collections are recorded."
                  : undefined
              }
            >
              <RecyclingBreakdownChart breakdown={breakdown} />
            </ChartFrame>
          </div>

          <ChartFrame
            title="Collection request status distribution"
            description="Every request across all nine lifecycle stages, zero-filled so nothing is hidden."
            loading={initialLoading}
            heightClassName="h-80"
            headerExtra={
              data ? (
                <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                  {formatCount(statusTotal)} requests
                </span>
              ) : null
            }
            empty={
              !initialLoading && statusTotal === 0
                ? "No collection requests yet. Status distribution appears once the first request is submitted."
                : undefined
            }
          >
            <StatusDistributionChart rows={statusRows} />
          </ChartFrame>

          <div className="grid gap-4 xl:grid-cols-2">
            <section
              data-slot="admin-dashboard-area-wise"
              className="flex min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-foreground">
                    Area-wise statistics
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Requests, collected weight and verified revenue grouped by
                    the service area saved on each request.
                  </p>
                </div>
                {data ? (
                  <span className="metric shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatCount(areaWise.length)} area
                    {areaWise.length === 1 ? "" : "s"}
                  </span>
                ) : null}
              </header>
              {initialLoading ? (
                <div className="space-y-2" aria-hidden="true">
                  <span className="sr-only">Loading area-wise statistics</span>
                  {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-12 w-full rounded-xl" />
                  ))}
                </div>
              ) : (
                <DataTable
                  columns={areaColumns}
                  rows={areaWise}
                  rowKey={(row) => row.serviceAreaId}
                  caption="Area-wise request, collection and revenue statistics"
                  skeletonRows={4}
                  className="rounded-xl bg-transparent p-0 ring-0 sm:p-0"
                  empty={
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      <MapPinIcon
                        aria-hidden="true"
                        className="size-5 text-muted-foreground"
                      />
                      <span>
                        No service area activity yet. Area statistics appear
                        once requests are submitted.
                      </span>
                    </div>
                  }
                />
              )}
            </section>

            <section
              data-slot="admin-dashboard-center-performance"
              className="flex min-w-0 flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-foreground">
                    Centre performance
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Processed items and weights per recycling centre, including
                    the unassigned bucket, with each centre&apos;s recyclable
                    recovery rate.
                  </p>
                </div>
                {data ? (
                  <span className="metric shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatCount(centerPerformance.length)} centre
                    {centerPerformance.length === 1 ? "" : "s"}
                  </span>
                ) : null}
              </header>
              {initialLoading ? (
                <div className="space-y-2" aria-hidden="true">
                  <span className="sr-only">
                    Loading centre performance statistics
                  </span>
                  {Array.from({ length: 4 }, (_, index) => (
                    <Skeleton key={index} className="h-12 w-full rounded-xl" />
                  ))}
                </div>
              ) : (
                <DataTable
                  columns={centerColumns}
                  rows={centerPerformance}
                  rowKey={(row) =>
                    row.centerId ?? `unassigned:${row.name}`
                  }
                  caption="Recycling centre processed items, weights and recyclable rate"
                  skeletonRows={4}
                  className="rounded-xl bg-transparent p-0 ring-0 sm:p-0"
                  empty={
                    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                      <FactoryIcon
                        aria-hidden="true"
                        className="size-5 text-muted-foreground"
                      />
                      <span>
                        No recycling recorded yet. Centre performance appears
                        once operators process collected items.
                      </span>
                    </div>
                  }
                />
              )}
            </section>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <PackageCheckIcon aria-hidden="true" className="size-3.5" />
            <span>
              Weight is shown in kilograms from integer grams; revenue in BDT
              from integer poisha. Months are Asia/Dhaka calendar buckets.
            </span>
          </div>
        </>
      )}
    </div>
  );
}
