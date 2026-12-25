"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import { queryKeys } from "@/lib/query-keys";
import {
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  NOTIFICATION_PAGE_LIMIT,
  NOTIFICATION_POLL_INTERVAL_MS,
  NOTIFICATION_POPOVER_LIMIT,
  type MarkAllNotificationsResult,
  type NotificationListFilters,
  type NotificationListResponse,
} from "@/lib/notifications";

/**
 * Polling contract (no WebSocket): fetch on mount, refetch whenever the tab or
 * window regains focus/visibility, poll while visible, and invalidate after
 * every mutation. React Query's focus manager listens to both window `focus`
 * and `visibilitychange`, and pauses the interval while hidden.
 */
const POLLING_OPTIONS = {
  staleTime: 15_000,
  refetchOnMount: "always",
  // "always" (not just when stale) so returning to the tab refreshes the
  // badge/list immediately, even right after a recent fetch.
  refetchOnWindowFocus: "always",
  refetchOnReconnect: true,
  refetchInterval: NOTIFICATION_POLL_INTERVAL_MS,
  refetchIntervalInBackground: false,
} as const;

function useNotificationsEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** Caller's unread count; shared by the topbar bell and the inbox tabs. */
export function useUnreadNotificationCount() {
  const enabled = useNotificationsEnabled();
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount(),
    queryFn: ({ signal }) => fetchUnreadNotificationCount(signal),
    enabled,
    ...POLLING_OPTIONS,
  });
}

/**
 * Recent items for the bell popover. Pass the popover's open state as
 * `enabled`, so opening the bell always fetches fresh items.
 */
export function useRecentNotifications(
  enabled: boolean,
  limit: number = NOTIFICATION_POPOVER_LIMIT,
) {
  const authenticated = useNotificationsEnabled();
  const filters: NotificationListFilters = { page: 1, limit };
  return useQuery({
    queryKey: queryKeys.notifications.list(filters),
    queryFn: ({ signal }) => fetchNotifications(filters, signal),
    enabled: authenticated && enabled,
    staleTime: 15_000,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: true,
  });
}

/** Paginated inbox list; keeps the previous page visible while the next loads. */
export function useNotificationsList(filters: NotificationListFilters) {
  const authenticated = useNotificationsEnabled();
  return useQuery<NotificationListResponse>({
    queryKey: queryKeys.notifications.list(filters),
    queryFn: ({ signal }) => fetchNotifications(filters, signal),
    enabled: authenticated,
    placeholderData: keepPreviousData,
    ...POLLING_OPTIONS,
  });
}

/** Marks one notification read, then refreshes unread count and every list. */
export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    // Fire-and-forget invalidation so callers that await `mutateAsync` before
    // navigating away are released as soon as the POST succeeds.
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
    },
  });
}

/** Marks every unread notification read; applies the server's new count. */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation<MarkAllNotificationsResult, Error, void>({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: async (result) => {
      queryClient.setQueryData(queryKeys.notifications.unreadCount(), result.unreadCount);
      await queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
    },
  });
}

export { NOTIFICATION_PAGE_LIMIT, NOTIFICATION_POPOVER_LIMIT };
