"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Popover } from "@base-ui/react/popover";
import {
  ArrowUpRightIcon,
  BellIcon,
  CheckCheckIcon,
  CheckIcon,
  CircleAlertIcon,
  InboxIcon,
  RotateCcwIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import type { UserRole } from "@/lib/auth-types";
import { getApiErrorMessage } from "@/lib/api";
import { formatCount, formatDhakaDateTime } from "@/lib/format";
import {
  formatUnreadBadge,
  getNotificationTypeMeta,
  resolveNotificationLink,
  type AppNotification,
} from "@/lib/notifications";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useRecentNotifications,
  useUnreadNotificationCount,
} from "@/hooks/use-notifications";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";

function NotificationPopoverSkeleton() {
  return (
    <div className="space-y-4 p-4" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="mt-1 size-2 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="ml-auto h-3 w-24" />
            </div>
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Topbar notification bell: unread badge, recent items popover and a link to
 * the full inbox. Polls the unread count on mount/focus/interval and refreshes
 * recent items every time the popover opens. Links are validated against the
 * signed-in user's role before rendering; unsafe or foreign-role targets show
 * as plain text with a Mark as read action instead.
 */
export function NotificationBell({ role }: { role: UserRole }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const unreadQuery = useUnreadNotificationCount();
  const recentQuery = useRecentNotifications(open);
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();

  const unread = unreadQuery.data ?? 0;
  const badge = formatUnreadBadge(unread);
  const items = recentQuery.data?.data ?? [];

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next && !unreadQuery.isFetching) {
      void unreadQuery.refetch();
    }
  }

  function markOne(id: string) {
    markRead.mutate(id, {
      onError: (error) =>
        toast.error(
          getApiErrorMessage(error, "We couldn't mark that notification as read."),
        ),
    });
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

  // Read-before-navigate: wait for the mark-read POST before leaving the
  // page, so navigating between route groups can never abort the request.
  // Modified clicks (new tab/window) keep the browser default untouched.
  async function handleItemNavigate(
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
      }
    }
    setOpen(false);
    router.push(href);
  }

  function renderRecentItem(item: AppNotification) {
    const meta = getNotificationTypeMeta(item.type);
    const Icon = meta.icon;
    const href = resolveNotificationLink(item.link, role);
    const isUnread = !item.readAt;

    return (
      <li
        key={item.id}
        data-slot="notification-popover-item"
        data-unread={isUnread || undefined}
        className={cn(
          "border-b border-border/60 last:border-b-0",
          isUnread && "bg-accent/40",
        )}
      >
        <div className="flex items-start gap-3 px-4 py-3">
          <span
            aria-hidden="true"
            className={cn(
              "mt-1.5 size-2 shrink-0 rounded-full",
              isUnread ? "bg-primary" : "bg-transparent",
            )}
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <StatusBadge
                tone={meta.tone}
                icon={<Icon aria-hidden="true" />}
                className="h-5 px-2 text-[11px]"
              >
                {meta.label}
              </StatusBadge>
              <span className="sr-only">{isUnread ? "Unread" : "Read"}</span>
              <time
                dateTime={item.createdAt}
                className="metric ml-auto text-[11px] text-muted-foreground"
              >
                {formatDhakaDateTime(item.createdAt)}
              </time>
            </div>

            {href ? (
              <Link
                href={href}
                onClick={(event) => void handleItemNavigate(item, href, event)}
                className="block rounded-sm text-sm leading-snug font-semibold text-foreground outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover"
              >
                {item.title}
              </Link>
            ) : (
              <p className="text-sm leading-snug font-semibold text-foreground">
                {item.title}
              </p>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">{item.body}</p>

            {isUnread && !href ? (
              <button
                type="button"
                onClick={() => markOne(item.id)}
                disabled={markRead.isPending}
                aria-label={`Mark as read: ${item.title}`}
                className="inline-flex items-center gap-1 rounded-full text-xs font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:opacity-50"
              >
                <CheckIcon aria-hidden="true" className="size-3.5" />
                Mark as read
              </button>
            ) : null}
          </div>
        </div>
      </li>
    );
  }

  let body: React.ReactNode;
  if (recentQuery.isPending) {
    body = (
      <>
        <NotificationPopoverSkeleton />
        <span role="status" className="sr-only">
          Loading notifications…
        </span>
      </>
    );
  } else if (recentQuery.isError && !recentQuery.data) {
    body = (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 px-5 py-8 text-center"
      >
        <CircleAlertIcon aria-hidden="true" className="size-5 text-destructive" />
        <div className="space-y-1">
          <p className="text-sm font-medium text-foreground">
            We couldn&apos;t load your notifications
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {getApiErrorMessage(
              recentQuery.error,
              "Please try again in a moment.",
            )}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() => void recentQuery.refetch()}
          loading={recentQuery.isFetching}
        >
          {!recentQuery.isFetching ? <RotateCcwIcon aria-hidden="true" /> : null}
          Try again
        </Button>
      </div>
    );
  } else if (items.length === 0) {
    body = (
      <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground"
        >
          <InboxIcon className="size-5" />
        </span>
        <p className="text-sm font-medium text-foreground">No notifications yet</p>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Updates about your pickups, payments and recycling will appear here.
        </p>
      </div>
    );
  } else {
    body = (
      <ul
        data-slot="notification-popover-list"
        aria-busy={recentQuery.isFetching || undefined}
        className="divide-y-0"
      >
        {items.map(renderRecentItem)}
      </ul>
    );
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        data-slot="notification-bell-trigger"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        title={unread > 0 ? `${formatCount(unread)} unread notifications` : "Notifications"}
        className={cn(buttonVariants({ variant: "outline", size: "icon" }), "relative")}
      >
        <BellIcon aria-hidden="true" />
        {badge ? (
          <span
            aria-hidden="true"
            data-slot="notification-badge"
            className="metric absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] leading-none font-semibold text-primary-foreground ring-2 ring-background"
          >
            {badge}
          </span>
        ) : null}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="isolate z-50 outline-none"
        >
          <Popover.Popup
            data-slot="notification-popover"
            className="w-[min(92vw,384px)] origin-(--transform-origin) overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-xl ring-1 ring-foreground/10 duration-150 outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border/70 px-4 py-3">
              <div className="min-w-0">
                <Popover.Title className="font-display text-base leading-tight font-semibold tracking-[-0.02em]">
                  Notifications
                </Popover.Title>
                <Popover.Description
                  aria-live="polite"
                  className="metric mt-1 text-xs text-muted-foreground"
                >
                  {unread > 0 ? `${formatCount(unread)} unread` : "You're all caught up"}
                </Popover.Description>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                data-slot="popover-mark-all-read"
                onClick={handleMarkAll}
                loading={markAll.isPending}
                disabled={markAll.isPending || unread === 0}
                className="shrink-0"
              >
                {!markAll.isPending ? <CheckCheckIcon aria-hidden="true" /> : null}
                Mark all read
              </Button>
            </div>

            <div className="max-h-[min(60vh,420px)] overflow-y-auto overscroll-contain">
              {body}
            </div>

            <div className="border-t border-border/70 p-2">
              <Link
                href="/notifications"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-full")}
              >
                View all notifications
                <ArrowUpRightIcon aria-hidden="true" />
              </Link>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
