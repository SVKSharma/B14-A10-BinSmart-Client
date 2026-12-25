"use client";

import { useTransition, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpRightIcon,
  BellOffIcon,
  CheckCheckIcon,
  CheckIcon,
  CircleAlertIcon,
  InboxIcon,
  RefreshCwIcon,
  RotateCcwIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import type { UserRole } from "@/lib/auth-types";
import { formatCount, formatDhakaDateTime } from "@/lib/format";
import {
  buildInboxQueryString,
  formatUnreadBadge,
  getNotificationTypeMeta,
  parseInboxQuery,
  resolveNotificationLink,
  type AppNotification,
} from "@/lib/notifications";
import { queryKeys } from "@/lib/query-keys";
import {
  NOTIFICATION_PAGE_LIMIT,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotificationsList,
  useUnreadNotificationCount,
} from "@/hooks/use-notifications";
import { useQueryClient } from "@tanstack/react-query";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import { PageHeader } from "@/components/dashboard/page-header";
import { FilterBar } from "@/components/dashboard/search-filter";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";

function InboxSkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <ul aria-hidden="true" className="divide-y divide-border/70">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex items-start gap-3 px-4 py-4 sm:px-5">
          <Skeleton className="mt-1.5 size-2 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="ml-auto h-3 w-32" />
            </div>
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-full max-w-md" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Shared `/notifications` inbox for every role. All state lives in the URL
 * (`?unread=true&page=2`) so refresh, back/forward and shared links keep the
 * same view. Server pagination/filtering is reused as-is; every row is scoped
 * to the signed-in recipient by the API. Notification links are re-validated
 * against the current role on every render, so stale or foreign-role targets
 * are never actionable.
 */
export function NotificationsInbox() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const { page, unreadOnly } = parseInboxQuery(searchParams);
  const filters = {
    page,
    limit: NOTIFICATION_PAGE_LIMIT,
    unread: unreadOnly ? true : undefined,
  };

  const listQuery = useNotificationsList(filters);
  const unreadQuery = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  if (!user) return null;

  const role = user.role;
  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page,
    limit: NOTIFICATION_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const unreadCount = unreadQuery.data ?? 0;
  const unreadBadge = formatUnreadBadge(unreadCount);
  const busy = listQuery.isFetching || isNavigating;

  function navigate(next: { page: number; unreadOnly: boolean }) {
    const href = `${pathname}${buildInboxQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  function handleFilterChange(nextUnreadOnly: boolean) {
    if (nextUnreadOnly === unreadOnly) return;
    navigate({ page: 1, unreadOnly: nextUnreadOnly });
  }

  function handlePageChange(nextPage: number) {
    navigate({ page: nextPage, unreadOnly });
  }

  function handleMarkRead(item: AppNotification) {
    markRead.mutate(item.id, {
      onError: (error) => {
        toast.error(
          getApiErrorMessage(error, "We couldn't mark that notification as read."),
        );
        // A 404 means the row is gone or no longer ours; refresh so it disappears.
        if (error instanceof ApiError && error.status === 404) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
        }
      },
    });
  }

  // Read-before-navigate: the POST completes before the route changes, so a
  // link into another workspace layout can never abort the mark-read request.
  // Modified clicks (new tab/window) keep the browser default untouched.
  async function handleOpen(
    item: AppNotification,
    href: string,
    event: MouseEvent<HTMLAnchorElement>,
  ) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    if (!item.readAt) {
      try {
        await markRead.mutateAsync(item.id);
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, "We couldn't mark that notification as read."),
        );
        if (error instanceof ApiError && error.status === 404) {
          void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
        }
      }
    }
    router.push(href);
  }

  function handleMarkAll() {
    markAll.mutate(undefined, {
      onSuccess: (result) => {
        toast.success(
          result.updated > 0
            ? `Marked ${result.updated} notification${result.updated === 1 ? "" : "s"} as read.`
            : "You're all caught up.",
        );
      },
      onError: (error) =>
        toast.error(
          getApiErrorMessage(error, "We couldn't mark your notifications as read."),
        ),
    });
  }

  function handleRefresh() {
    void listQuery.refetch();
    void unreadQuery.refetch();
  }

  let listBody: React.ReactNode;
  if (listQuery.isPending) {
    listBody = (
      <>
        <InboxSkeletonRows />
        <span role="status" className="sr-only">
          Loading notifications…
        </span>
      </>
    );
  } else if (listQuery.isError && !listQuery.data) {
    listBody = (
      <div role="alert" className="px-4 py-6 sm:px-6">
        <EmptyState
          icon={<CircleAlertIcon aria-hidden="true" className="text-destructive" />}
          title="We couldn't load your notifications"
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
      </div>
    );
  } else if (items.length === 0) {
    if (unreadOnly) {
      listBody = (
        <div className="px-4 py-4 sm:px-6">
          <EmptyState
            icon={<BellOffIcon aria-hidden="true" />}
            title="You're all caught up"
            description="No unread notifications right now. Switch to All to see earlier updates."
            action={
              <Button
                type="button"
                variant="outline"
                onClick={() => handleFilterChange(false)}
              >
                View all notifications
              </Button>
            }
          />
        </div>
      );
    } else if (page > 1) {
      listBody = (
        <div className="px-4 py-4 sm:px-6">
          <EmptyState
            icon={<InboxIcon aria-hidden="true" />}
            title="This page has no notifications"
            description={`You have ${formatCount(meta.total)} notification${meta.total === 1 ? "" : "s"} in total, across fewer pages.`}
            action={
              <Button type="button" onClick={() => navigate({ page: 1, unreadOnly })}>
                Go to the first page
              </Button>
            }
          />
        </div>
      );
    } else {
      listBody = (
        <div className="px-4 py-4 sm:px-6">
          <EmptyState
            icon={<InboxIcon aria-hidden="true" />}
            title="No notifications yet"
            description="When your pickup requests, payments or recycling updates change, they'll show up here."
            action={
              <Link
                href={config.items[0]?.href ?? "/"}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Back to your {ROLE_BACK_LABEL[role]}
              </Link>
            }
          />
        </div>
      );
    }
  } else {
    listBody = (
      <ul
        data-slot="notification-list"
        aria-label="Notifications"
        aria-busy={listQuery.isFetching || undefined}
        className={cn(
          "divide-y divide-border/70",
          busy && "opacity-70 transition-opacity motion-reduce:transition-none",
        )}
      >
        {items.map((item) => {
          const metaForType = getNotificationTypeMeta(item.type);
          const Icon = metaForType.icon;
          const href = resolveNotificationLink(item.link, role);
          const isUnread = !item.readAt;
          const markingThis = markRead.isPending && markRead.variables === item.id;

          return (
            <li
              key={item.id}
              data-slot="notification-row"
              data-notification-id={item.id}
              data-unread={isUnread || undefined}
              className={cn(
                "flex flex-col gap-3 px-4 py-4 transition-colors sm:flex-row sm:items-start sm:gap-4 sm:px-5",
                isUnread ? "bg-accent/35" : "bg-transparent",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-2 hidden size-2 shrink-0 rounded-full sm:block",
                  isUnread ? "bg-primary" : "bg-transparent",
                )}
              />

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  <StatusBadge
                    tone={metaForType.tone}
                    icon={<Icon aria-hidden="true" />}
                  >
                    {metaForType.label}
                  </StatusBadge>
                  {isUnread ? (
                    <span
                      data-slot="unread-pill"
                      className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold tracking-wide text-primary-foreground uppercase"
                    >
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      Unread
                    </span>
                  ) : null}
                  <time
                    dateTime={item.createdAt}
                    className="metric text-xs text-muted-foreground sm:ml-auto"
                  >
                    {formatDhakaDateTime(item.createdAt)}
                  </time>
                </div>

                <h2 className="text-sm leading-snug font-semibold text-foreground sm:text-base">
                  {href ? (
                    <Link
                      href={href}
                      onClick={(event) => void handleOpen(item, href, event)}
                      className="rounded-sm outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                </h2>

                <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>

                {!href && item.link ? (
                  <p className="text-xs text-muted-foreground italic">
                    This update doesn&apos;t open from your workspace.
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-2 pt-1 sm:hidden">
                  {href ? (
                    <Link
                      href={href}
                      onClick={(event) => void handleOpen(item, href, event)}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Open
                      <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                    </Link>
                  ) : null}
                  {isUnread ? (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item)}
                      disabled={markingThis}
                      aria-label={`Mark as read: ${item.title}`}
                      className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline disabled:opacity-50"
                    >
                      <CheckIcon aria-hidden="true" className="size-3.5" />
                      {markingThis ? "Marking…" : "Mark as read"}
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
                {href ? (
                  <Link
                    href={href}
                    onClick={(event) => void handleOpen(item, href, event)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "xs" }),
                      "gap-1",
                    )}
                  >
                    Open
                    <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                  </Link>
                ) : null}
                {isUnread ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => handleMarkRead(item)}
                    loading={markingThis}
                    aria-label={`Mark as read: ${item.title}`}
                  >
                    {!markingThis ? <CheckIcon aria-hidden="true" /> : null}
                    Mark as read
                  </Button>
                ) : (
                  <span className="metric inline-flex items-center gap-1 px-2 text-xs text-muted-foreground">
                    <CheckIcon aria-hidden="true" className="size-3.5" />
                    Read
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div data-slot="notifications-inbox" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {config.workspaceLabel}
          </span>
        }
        title="Notifications, in one place."
        description="Follow every pickup request, payment and recycling update for your account. Unread items stay highlighted until you open or mark them read."
        actions={
          <>
            <Button
              type="button"
              data-slot="inbox-refresh"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              className="h-10"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Button
              type="button"
              data-slot="inbox-mark-all-read"
              size="sm"
              onClick={handleMarkAll}
              loading={markAll.isPending}
              disabled={markAll.isPending || unreadCount === 0}
              className="h-10"
            >
              {!markAll.isPending ? <CheckCheckIcon aria-hidden="true" /> : null}
              Mark all read
            </Button>
          </>
        }
      />

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="notification-summary">
            {listQuery.data
              ? unreadOnly
                ? `${formatCount(meta.total)} unread`
                : `${formatCount(meta.total)} notifications · ${formatCount(unreadCount)} unread`
              : "Loading notifications…"}
          </span>
        }
      >
        <div
          role="group"
          aria-label="Filter notifications"
          className="inline-flex rounded-full bg-muted p-1 ring-1 ring-foreground/10"
        >
          <button
            type="button"
            aria-pressed={!unreadOnly}
            data-slot="filter-all"
            onClick={() => handleFilterChange(false)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
              !unreadOnly
                ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/10"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            All
          </button>
          <button
            type="button"
            aria-pressed={unreadOnly}
            data-slot="filter-unread"
            onClick={() => handleFilterChange(true)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
              unreadOnly
                ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/10"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            Unread
            {unreadBadge ? (
              <span
                data-slot="unread-filter-badge"
                className="metric inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] leading-none font-semibold text-primary-foreground"
              >
                {unreadBadge}
              </span>
            ) : null}
          </button>
        </div>
      </FilterBar>

      <section
        data-slot="notifications-panel"
        aria-label="Notification list"
        className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
      >
        {listBody}
        {items.length > 0 && !(listQuery.isError && !listQuery.data) ? (
          <div className="border-t border-border/70 bg-muted/20 px-4 py-3.5 sm:px-5">
            <Pagination
              page={meta.page}
              pages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={handlePageChange}
              disabled={listQuery.isFetching || isNavigating}
            />
          </div>
        ) : null}
      </section>
    </div>
  );
}

const ROLE_BACK_LABEL: Record<UserRole, string> = {
  customer: "dashboard",
  operator: "operator overview",
  admin: "admin overview",
};
