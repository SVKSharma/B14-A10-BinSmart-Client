import type { NotificationListFilters } from "@/lib/notifications";
import type { AdminCategoryListFilters } from "@/lib/admin-categories";
import type { LocationKind } from "@/lib/admin-locations";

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
  adminCategories: {
    all: () => ["admin", "categories"] as const,
    list: (filters: AdminCategoryListFilters) =>
      ["admin", "categories", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["admin", "categories", "detail", id] as const,
  },
  adminLocations: {
    all: (kind: LocationKind) => ["admin", "locations", kind] as const,
    list: (kind: LocationKind, filters: object) =>
      ["admin", "locations", kind, "list", compactFilters(filters)] as const,
    detail: (kind: LocationKind, id: string) =>
      ["admin", "locations", kind, "detail", id] as const,
  },
  adminOperators: {
    all: () => ["admin", "operators"] as const,
    list: (filters: object) =>
      ["admin", "operators", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["admin", "operators", "detail", id] as const,
  },
  publicCatalog: {
    pickup: () => ["public", "pickup-catalog"] as const,
  },
  customerDashboard: {
    all: () => ["customer", "dashboard"] as const,
  },
  customerRequests: {
    all: () => ["customer", "requests"] as const,
    list: (filters: object) =>
      ["customer", "requests", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["customer", "requests", "detail", id] as const,
  },
  customerPayments: {
    all: () => ["customer", "payments"] as const,
    list: (filters: object) =>
      ["customer", "payments", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["customer", "payments", "detail", id] as const,
  },
  adminDashboard: {
    all: () => ["admin", "dashboard"] as const,
  },
  adminRequests: {
    all: () => ["admin", "requests"] as const,
    list: (filters: object) =>
      ["admin", "requests", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["admin", "requests", "detail", id] as const,
  },
  operatorDashboard: {
    all: () => ["operator", "dashboard"] as const,
  },
  operatorRequests: {
    all: () => ["operator", "requests"] as const,
    list: (filters: object) =>
      ["operator", "requests", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["operator", "requests", "detail", id] as const,
  },
  operatorRecycling: {
    all: () => ["operator", "recycling"] as const,
    list: (filters: object) =>
      ["operator", "recycling", "list", compactFilters(filters)] as const,
    detail: (id: string) => ["operator", "recycling", "detail", id] as const,
    centers: () => ["operator", "recycling", "centers"] as const,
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
