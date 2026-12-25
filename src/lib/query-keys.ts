import type { NotificationListFilters } from "@/lib/notifications";

/**
 * TanStack Query key conventions. Feature sections add their own functions
 * here so cache invalidation stays predictable across pages.
 *
 * Rules:
 * - Keys are arrays, most general first: `[scope, resource, ...filters]`.
 * - List keys include normalized filter params so changing page/search/filter
 *   produces a distinct cache entry.
 * - Mutations invalidate the narrowest affected list/details rather than
 *   calling `queryClient.clear()`.
 *
 * Example (added when the feature ships):
 *   requests: {
 *     all: () => ["customer", "requests"] as const,
 *     list: (filters: RequestFilters) => ["customer", "requests", "list", filters] as const,
 *     detail: (id: string) => ["customer", "requests", "detail", id] as const,
 *   }
 */
export const queryKeys = {
  me: () => ["me"] as const,
  notifications: {
    all: () => ["notifications"] as const,
    unreadCount: () => ["notifications", "unread-count"] as const,
    list: (filters: NotificationListFilters) =>
      ["notifications", "list", compactFilters(filters)] as const,
  },
} as const;

/** Drops empty/undefined filter values so equivalent queries share a cache key. */
export function compactFilters<T extends object>(filters: T): Partial<T> {
  const entries = Object.entries(filters).filter(
    ([, value]) =>
      value !== undefined &&
      value !== null &&
      value !== "" &&
      !(Array.isArray(value) && value.length === 0),
  );
  return Object.fromEntries(entries) as Partial<T>;
}
