"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  InboxIcon,
  PackageCheckIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScaleIcon,
  TruckIcon,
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
  REQUEST_STATUSES,
  getRequestStatusMeta,
  type RequestStatus,
} from "@/lib/request-status";
import {
  formatDashboardMonth,
  formatDashboardMonthShort,
  type DashboardStatusCount,
} from "@/lib/analytics";
import { useOperatorDashboard } from "@/hooks/use-operator-dashboard";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { ChartFrame } from "@/components/dashboard/chart-frame";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { StatusTone } from "@/components/ui/status-badge";

const STATUS_BAR_CLASS: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground/50",
  success: "bg-primary",
  warning: "bg-clay",
  danger: "bg-destructive",
  info: "bg-sky",
  signal: "bg-primary/70",
};

function StatusOverviewSkeleton() {
  return (
    <div>
      <span className="sr-only">Loading request status overview…</span>
      <ul className="space-y-3.5" aria-hidden="true">
        {REQUEST_STATUSES.map((status) => (
          <li key={status} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-10" />
            </div>
            <Skeleton className="h-1.5 w-full rounded-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Operator dashboard overview at `/operator/dashboard` (Section 26).
 *
 * Every figure comes from `GET /api/operator/dashboard`, scoped server-side to
 * the signed-in operator's current assignments. Charts are lightweight CSS/SVG
 * bars over real aggregate rows — no fabricated series. Loading renders
 * skeletons; errors offer retry; an empty route shows honest zeros and empty
 * chart messages.
 */
export function OperatorDashboardOverview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const dashboardQuery = useOperatorDashboard();

  if (!user) return null;

  const navConfig = getRoleNavConfig("operator");
  const accent = ACCENT_STYLES[navConfig.accent];
  const data = dashboardQuery.data;
  const initialLoading = dashboardQuery.isPending && !data;
  const initialError = dashboardQuery.isError && !data;

  const countByStatus = new Map<RequestStatus, number>();
  for (const row of data?.statusOverview ?? []) {
    countByStatus.set(row.status, Number(row.count ?? 0));
  }
  const statusRows: DashboardStatusCount[] = REQUEST_STATUSES.map((status) => ({
    status,
    count: countByStatus.get(status) ?? 0,
  }));
  const statusTotal = statusRows.reduce((sum, row) => sum + row.count, 0);
  const maxStatusCount = statusRows.reduce(
    (max, row) => Math.max(max, row.count),
    0,
  );

  const monthlyCollections = data?.monthlyCollections ?? [];
  const totalCollectionsInWindow = monthlyCollections.reduce(
    (sum, point) => sum + point.collectedRequests,
    0,
  );
  const maxMonthlyGrams = monthlyCollections.reduce(
    (max, point) => Math.max(max, point.collectedGrams),
    0,
  );
  const firstMonth = monthlyCollections[0]?.month;
  const lastMonth = monthlyCollections[monthlyCollections.length - 1]?.month;
  const monthRangeLabel =
    firstMonth && lastMonth
      ? `${formatDashboardMonth(firstMonth)} – ${formatDashboardMonth(lastMonth)}`
      : null;

  const categoryDistribution = data?.categoryDistribution ?? [];
  const maxCategoryGrams = categoryDistribution.reduce(
    (max, row) => Math.max(max, row.actualGrams),
    0,
  );
  const totalCategoryGrams = categoryDistribution.reduce(
    (sum, row) => sum + row.actualGrams,
    0,
  );

  const cards: Array<{
    label: string;
    value: string;
    hint: string;
    icon: ReactNode;
    tone: "neutral" | "clay" | "sky" | "signal" | "primary";
  }> = [
    {
      label: "Total assigned requests",
      value: formatCount(data?.cards.totalAssignedRequests),
      hint: "Every request admin has assigned to you",
      icon: <ClipboardListIcon aria-hidden="true" />,
      tone: "neutral",
    },
    {
      label: "New assigned requests",
      value: formatCount(data?.cards.newAssignedRequests),
      hint: "Approved and waiting for your pickup schedule",
      icon: <InboxIcon aria-hidden="true" />,
      tone: "clay",
    },
    {
      label: "Scheduled pickups",
      value: formatCount(data?.cards.scheduledPickups),
      hint: "Pickup slot confirmed with the customer",
      icon: <TruckIcon aria-hidden="true" />,
      tone: "sky",
    },
    {
      label: "Collected requests",
      value: formatCount(data?.cards.collectedRequests),
      hint: "Collection recorded with actual weights",
      icon: <PackageCheckIcon aria-hidden="true" />,
      tone: "primary",
    },
    {
      label: "Completed requests",
      value: formatCount(data?.cards.completedRequests),
      hint: "Paid, recycling recorded and completed",
      icon: <CircleCheckIcon aria-hidden="true" />,
      tone: "signal",
    },
    {
      label: "Total collected waste",
      value: formatKgFromGrams(data?.cards.totalCollectedGrams),
      hint: "Actual weight across your collected pickups",
      icon: <ScaleIcon aria-hidden="true" />,
      tone: "primary",
    },
  ];

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorDashboard.all(),
    });
  }

  return (
    <div data-slot="operator-dashboard" className="space-y-6">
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
        title="Your collection route, at a glance."
        description="Live totals calculated from every request admin has assigned to you — collection progress, collected weights by month and waste category, and where each assignment stands."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={dashboardQuery.isFetching}
              data-slot="operator-dashboard-refresh"
            >
              {!dashboardQuery.isFetching ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/operator/requests"
              data-slot="operator-dashboard-assigned-requests"
              className={cn(buttonVariants({ size: "sm" }), "h-10")}
            >
              <ClipboardListIcon aria-hidden="true" />
              Assigned requests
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
          title="We couldn't load your dashboard"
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
                  We couldn&apos;t refresh your dashboard. Showing the last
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
            aria-label="Your collection summary"
            data-slot="operator-dashboard-cards"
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

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <ChartFrame
              title="Collection statistics"
              description={
                monthRangeLabel
                  ? `Collected weight by month across your current assignments, ${monthRangeLabel} (Asia/Dhaka). Hover a bar for exact totals.`
                  : "Collected weight by month across your current assignments."
              }
              loading={initialLoading}
              heightClassName="h-64"
              headerExtra={
                data ? (
                  <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                    {formatKgFromGrams(data.cards.totalCollectedGrams)} total
                  </span>
                ) : null
              }
              empty={
                !initialLoading && totalCollectionsInWindow === 0
                  ? "No collected pickups in the last 12 months yet. Record a collection and its weight to see monthly totals here."
                  : undefined
              }
            >
              <ul
                className="flex h-full items-end gap-1.5 sm:gap-2"
                aria-label="Monthly collected weight for the last 12 Dhaka months"
              >
                {monthlyCollections.map((point) => {
                  const heightPercent =
                    maxMonthlyGrams > 0
                      ? Math.max(
                          point.collectedGrams > 0 ? 4 : 0,
                          Math.round(
                            (point.collectedGrams / maxMonthlyGrams) * 100,
                          ),
                        )
                      : 0;
                  const pointLabel = `${formatDashboardMonth(point.month)} · ${formatCount(point.collectedRequests)} collection${point.collectedRequests === 1 ? "" : "s"} · ${formatKgFromGrams(point.collectedGrams)}`;
                  return (
                    <li
                      key={point.month}
                      data-slot="operator-dashboard-month"
                      data-month={point.month}
                      className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="sr-only">{pointLabel}</span>
                      <div
                        className="relative w-full flex-1"
                        title={pointLabel}
                        aria-hidden="true"
                      >
                        <div
                          className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-8 rounded-t-md bg-primary/80"
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span
                        className="metric text-[10px] leading-none text-muted-foreground"
                        aria-hidden="true"
                      >
                        {formatDashboardMonthShort(point.month)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </ChartFrame>

            <Card data-slot="operator-dashboard-status" className="h-full">
              <CardHeader>
                <CardTitle className="font-display text-lg font-medium tracking-[-0.02em]">
                  Request status overview
                </CardTitle>
                <CardDescription>
                  Where every request assigned to you currently stands. All
                  nine stages, zero-filled.
                  {data
                    ? ` Updated ${formatDhakaDateTime(data.generatedAt)}.`
                    : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {initialLoading ? (
                  <StatusOverviewSkeleton />
                ) : (
                  <ul
                    className="space-y-3.5"
                    aria-label="Assigned request counts by status"
                  >
                    {statusRows.map(({ status, count }) => {
                      const meta = getRequestStatusMeta(status);
                      const percentOfTotal =
                        statusTotal > 0
                          ? Math.round((count / statusTotal) * 100)
                          : 0;
                      const barWidth =
                        maxStatusCount > 0
                          ? Math.round((count / maxStatusCount) * 100)
                          : 0;
                      return (
                        <li
                          key={status}
                          data-slot="operator-dashboard-status-row"
                          data-status={status}
                          className="space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2 text-sm">
                            <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                              <meta.icon
                                aria-hidden="true"
                                className="size-3.5 shrink-0 text-muted-foreground"
                              />
                              <span className="truncate">{meta.label}</span>
                            </span>
                            <span className="metric shrink-0 text-xs text-muted-foreground">
                              {formatCount(count)}
                              {statusTotal > 0 ? (
                                <span className="ml-1.5 text-[11px]">
                                  ({percentOfTotal}%)
                                </span>
                              ) : null}
                            </span>
                          </div>
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-muted"
                            aria-hidden="true"
                          >
                            <div
                              className={cn(
                                "h-full rounded-full",
                                STATUS_BAR_CLASS[meta.tone],
                              )}
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <ChartFrame
            title="Waste category distribution"
            description="Actual collected weight by saved category snapshot across your collected pickups."
            loading={initialLoading}
            heightClassName="h-64"
            headerExtra={
              data && categoryDistribution.length > 0 ? (
                <span className="metric rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground">
                  {formatKgFromGrams(totalCategoryGrams)} collected
                </span>
              ) : null
            }
            empty={
              !initialLoading && categoryDistribution.length === 0
                ? "No collected waste by category yet. Categories appear here once you record collected weights."
                : undefined
            }
          >
            <ul
              className="h-full space-y-3 overflow-y-auto pr-1"
              aria-label="Collected weight by waste category"
            >
              {categoryDistribution.map((row, index) => {
                const barWidth =
                  maxCategoryGrams > 0
                    ? Math.max(
                        4,
                        Math.round((row.actualGrams / maxCategoryGrams) * 100),
                      )
                    : 0;
                return (
                  <li
                    key={`${row.categoryId ?? "unknown"}-${row.categorySlug}-${index}`}
                    data-slot="operator-dashboard-category-row"
                    className="space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-medium text-foreground">
                        {row.categoryName || "Unknown category"}
                      </span>
                      <span className="metric shrink-0 text-xs text-muted-foreground">
                        {formatKgFromGrams(row.actualGrams)}
                        <span className="ml-1.5 text-[11px]">
                          {formatCount(row.requestCount)} request
                          {row.requestCount === 1 ? "" : "s"}
                        </span>
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-muted"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${barWidth}%`,
                          backgroundColor: `var(--chart-${(index % 5) + 1})`,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </ChartFrame>
        </>
      )}
    </div>
  );
}
