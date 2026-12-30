"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClipboardListIcon,
  ClockIcon,
  EyeIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScaleIcon,
  TruckIcon,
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
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  pickupTimeSlotLabel,
  type CustomerRequestSummary,
} from "@/lib/customer-requests";
import {
  REQUEST_STATUSES,
  getRequestStatusMeta,
  type RequestStatus,
} from "@/lib/request-status";
import type { DashboardStatusCount } from "@/lib/analytics";
import { useCustomerDashboard } from "@/hooks/use-customer-dashboard";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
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
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/customer/request-badges";

const STATUS_BAR_CLASS: Record<StatusTone, string> = {
  neutral: "bg-muted-foreground/50",
  success: "bg-primary",
  warning: "bg-clay",
  danger: "bg-destructive",
  info: "bg-sky",
  signal: "bg-primary/70",
};

function requestFeeLabel(request: CustomerRequestSummary): string {
  return request.finalFeePoisha !== null ? "Final fee" : "Estimated fee";
}

function requestFeeValue(request: CustomerRequestSummary): string {
  return formatTakaFromPoisha(
    request.finalFeePoisha ?? request.estimatedFeePoisha,
  );
}

function RecentRequestsSkeleton() {
  return (
    <div>
      <span className="sr-only">Loading recent collection requests…</span>
      <ul className="space-y-2.5" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <li
            key={index}
            className="rounded-xl bg-muted/35 p-3.5 ring-1 ring-foreground/5"
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="mt-2.5 h-3 w-2/3" />
          </li>
        ))}
      </ul>
    </div>
  );
}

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

function RecentRequestRow({ request }: { request: CustomerRequestSummary }) {
  return (
    <li
      data-slot="customer-dashboard-recent-row"
      data-request-id={request.id}
      className="rounded-xl bg-muted/35 p-3.5 ring-1 ring-foreground/5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/dashboard/requests/${request.id}`}
              className="metric rounded-sm text-sm font-semibold text-foreground underline-offset-4 outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              {request.requestNumber}
            </Link>
            <RequestStatusBadge status={request.status} />
            <PaymentStatusBadge status={request.paymentStatus} />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {formatCount(request.itemCount)} categor
            {request.itemCount === 1 ? "y" : "ies"} ·{" "}
            {formatKgFromGrams(request.totalEstimatedGrams)} estimated · Pickup{" "}
            {formatDhakaDate(request.preferredDate)} ·{" "}
            {pickupTimeSlotLabel(request.preferredTimeSlot)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="metric text-right">
            <span className="block text-sm font-medium text-foreground">
              {requestFeeValue(request)}
            </span>
            <span className="block text-[11px] text-muted-foreground">
              {requestFeeLabel(request)}
            </span>
          </span>
          <Link
            href={`/dashboard/requests/${request.id}`}
            aria-label={`View request ${request.requestNumber}`}
            className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
          >
            <EyeIcon aria-hidden="true" />
          </Link>
        </div>
      </div>
    </li>
  );
}

/**
 * Customer dashboard overview at `/dashboard` (Section 25).
 *
 * All figures are calculated server-side from the signed-in customer's own
 * requests and successful payments. Loading renders skeletons, errors never
 * show fabricated numbers, and an empty account shows honest zero cards with
 * a first-pickup call to action.
 */
export function CustomerDashboardOverview() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const dashboardQuery = useCustomerDashboard();

  if (!user) return null;

  const navConfig = getRoleNavConfig("customer");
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
  const recentRequests = data?.recentRequests ?? [];

  const cards: Array<{
    label: string;
    value: string;
    hint: string;
    icon: ReactNode;
    tone: "neutral" | "clay" | "sky" | "signal" | "primary";
  }> = [
    {
      label: "Total requests",
      value: formatCount(data?.cards.totalRequests),
      hint: "Every pickup request you have submitted",
      icon: <ClipboardListIcon aria-hidden="true" />,
      tone: "neutral",
    },
    {
      label: "Pending requests",
      value: formatCount(data?.cards.pendingRequests),
      hint: "Requested or approved, awaiting scheduling",
      icon: <ClockIcon aria-hidden="true" />,
      tone: "clay",
    },
    {
      label: "Scheduled pickups",
      value: formatCount(data?.cards.scheduledPickups),
      hint: "Operator-assigned with a confirmed slot",
      icon: <TruckIcon aria-hidden="true" />,
      tone: "sky",
    },
    {
      label: "Completed collections",
      value: formatCount(data?.cards.completedRequests),
      hint: "Collected, paid and recycling recorded",
      icon: <CircleCheckIcon aria-hidden="true" />,
      tone: "signal",
    },
    {
      label: "Total waste collected",
      value: formatKgFromGrams(data?.cards.totalWasteCollectedGrams),
      hint: "Actual weight from collected pickups only",
      icon: <ScaleIcon aria-hidden="true" />,
      tone: "primary",
    },
    {
      label: "Total amount paid",
      value: formatTakaFromPoisha(data?.cards.totalAmountPaidPoisha),
      hint: "Verified successful payments only",
      icon: <WalletIcon aria-hidden="true" />,
      tone: "primary",
    },
  ];

  function handleRefresh() {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.customerDashboard.all(),
    });
  }

  return (
    <div data-slot="customer-dashboard" className="space-y-6">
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
        title="Your pickup desk, at a glance."
        description="Live totals calculated from your own pickup requests, collected weights and successful payments — plus your latest requests and where each one stands."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={handleRefresh}
              loading={dashboardQuery.isFetching}
              data-slot="customer-dashboard-refresh"
            >
              {!dashboardQuery.isFetching ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href="/dashboard/request-pickup"
              data-slot="customer-dashboard-request-pickup"
              className={cn(buttonVariants({ size: "sm" }), "h-10")}
            >
              <PlusIcon aria-hidden="true" />
              Request pickup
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
          title="We couldn't load your overview"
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
                  We couldn&apos;t refresh your overview. Showing the last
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
            aria-label="Your pickup summary"
            data-slot="customer-dashboard-cards"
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
            <Card data-slot="customer-dashboard-recent">
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <CardTitle className="font-display text-lg font-medium tracking-[-0.02em]">
                      Recent collection requests
                    </CardTitle>
                    <CardDescription>
                      Your latest requests, newest first. Open any request for
                      its full timeline, payment and recycling record.
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/dashboard/requests" />}
                    data-slot="customer-dashboard-all-requests"
                  >
                    All requests
                    <ArrowRightIcon aria-hidden="true" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {initialLoading ? (
                  <RecentRequestsSkeleton />
                ) : recentRequests.length === 0 ? (
                  <EmptyState
                    size="sm"
                    icon={<ClipboardListIcon aria-hidden="true" />}
                    title="No pickup requests yet"
                    description="Submit your first waste pickup request and it will appear here with its status, pickup window and fee."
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
                ) : (
                  <ul
                    className="space-y-2.5"
                    aria-label="Recent collection requests"
                  >
                    {recentRequests.map((request) => (
                      <RecentRequestRow key={request.id} request={request} />
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card data-slot="customer-dashboard-status">
              <CardHeader>
                <CardTitle className="font-display text-lg font-medium tracking-[-0.02em]">
                  Request status overview
                </CardTitle>
                <CardDescription>
                  All nine request stages, zero-filled so you can see where
                  every request stands.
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
                    aria-label="Request counts by status"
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
                          data-slot="customer-dashboard-status-row"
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
        </>
      )}
    </div>
  );
}
