import {
  BadgeCheckIcon,
  BanIcon,
  CalendarClockIcon,
  CalendarSyncIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClipboardListIcon,
  InfoIcon,
  RecycleIcon,
  RefreshCwIcon,
  TruckIcon,
  UserCheckIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";
import { apiFetch, apiFetchData } from "@/lib/api";
import { getSafeNextPath, getRequiredRoleForPath } from "@/lib/auth-routes";
import type { UserRole } from "@/lib/auth-types";
import type { StatusTone } from "@/components/ui/status-badge";

/** Mirrors the server's `NOTIFICATION_TYPES` enum. */
export const NOTIFICATION_TYPES = [
  "REQUEST_CREATED",
  "REQUEST_APPROVED",
  "REQUEST_REJECTED",
  "REQUEST_CANCELLED",
  "REQUEST_ASSIGNED",
  "REQUEST_REASSIGNED",
  "PICKUP_SCHEDULED",
  "PICKUP_RESCHEDULED",
  "WASTE_COLLECTED",
  "FINAL_FEE_CONFIRMED",
  "PAYMENT_COMPLETED",
  "RECYCLING_COMPLETED",
  "REQUEST_COMPLETED",
  "SYSTEM",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** Notification DTO returned by `GET /api/notifications` and mark-read. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  /** Internal app path or null; never rendered without `resolveNotificationLink`. */
  link: string | null;
  /** ISO timestamp once read, null while unread. */
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface NotificationListResponse {
  data: AppNotification[];
  meta: NotificationPageMeta;
}

export interface NotificationListFilters {
  page?: number;
  limit?: number;
  /** true → only unread rows; false/undefined → every notification. */
  unread?: boolean;
}

export interface MarkAllNotificationsResult {
  updated: number;
  unreadCount: number;
}

export const NOTIFICATION_PAGE_LIMIT = 10;
export const NOTIFICATION_POPOVER_LIMIT = 5;
export const NOTIFICATION_POLL_INTERVAL_MS = 60_000;

/** Serializes list filters to the query accepted by `GET /api/notifications`. */
export function buildNotificationsApiQuery(filters: NotificationListFilters): string {
  const params = new URLSearchParams();
  if (filters.page !== undefined) params.set("page", String(filters.page));
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.unread) params.set("unread", "true");
  const query = params.toString();
  return query ? `?${query}` : "";
}

export async function fetchNotifications(
  filters: NotificationListFilters,
  signal?: AbortSignal,
): Promise<NotificationListResponse> {
  return apiFetch<NotificationListResponse>(
    `/api/notifications${buildNotificationsApiQuery(filters)}`,
    { signal },
  );
}

export async function fetchUnreadNotificationCount(
  signal?: AbortSignal,
): Promise<number> {
  const data = await apiFetchData<{ unreadCount: number }>(
    "/api/notifications/unread-count",
    { signal },
  );
  return typeof data?.unreadCount === "number" ? data.unreadCount : 0;
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  return apiFetchData<AppNotification>(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { method: "POST" },
  );
}

export async function markAllNotificationsRead(): Promise<MarkAllNotificationsResult> {
  return apiFetchData<MarkAllNotificationsResult>("/api/notifications/read-all", {
    method: "POST",
  });
}

/** Caps the bell badge so large unread counts never break the topbar. */
export function formatUnreadBadge(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "";
  return count > 99 ? "99+" : String(Math.floor(count));
}

const LINK_ORIGIN = "https://binsmart.invalid";

/**
 * Shared authenticated routes that any signed-in role may be linked to.
 * Role-prefixed routes are validated separately via `getRequiredRoleForPath`.
 */
const SHARED_NOTIFICATION_PATHS = ["/notifications"] as const;

/**
 * Validates a notification link at render time and returns a safe href, or
 * null when the item must render as plain text. Rejects external URLs,
 * protocol-relative/backslash/encoded tricks, API and auth routes (via
 * `getSafeNextPath`), links into another role's workspace, and shared paths
 * that are not live destinations for notifications.
 */
export function resolveNotificationLink(
  raw: string | null | undefined,
  role: UserRole,
): string | null {
  const safe = getSafeNextPath(raw);
  if (!safe) return null;

  let pathname: string;
  try {
    pathname = new URL(safe, LINK_ORIGIN).pathname;
  } catch {
    return null;
  }

  const requiredRole = getRequiredRoleForPath(pathname);
  if (requiredRole !== null) return requiredRole === role ? safe : null;

  const isSharedLive = SHARED_NOTIFICATION_PATHS.some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  );
  return isSharedLive ? safe : null;
}

export interface InboxQueryState {
  page: number;
  unreadOnly: boolean;
}

/** Parses `/notifications` URL state; garbage values fall back to page 1 / All. */
export function parseInboxQuery(
  params: Pick<URLSearchParams, "get">,
): InboxQueryState {
  const unreadOnly = params.get("unread") === "true";
  const rawPage = params.get("page");
  const parsed =
    rawPage !== null && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= 10_000 ? parsed : 1;
  return { page, unreadOnly };
}

/** Builds the canonical query string (`?unread=true&page=2`, defaults omitted). */
export function buildInboxQueryString(state: InboxQueryState): string {
  const params = new URLSearchParams();
  if (state.unreadOnly) params.set("unread", "true");
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface NotificationTypeMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

export const NOTIFICATION_TYPE_META: Record<NotificationType, NotificationTypeMeta> = {
  REQUEST_CREATED: {
    label: "New request",
    tone: "info",
    icon: ClipboardListIcon,
  },
  REQUEST_APPROVED: {
    label: "Approved",
    tone: "success",
    icon: CircleCheckIcon,
  },
  REQUEST_REJECTED: {
    label: "Rejected",
    tone: "danger",
    icon: CircleXIcon,
  },
  REQUEST_CANCELLED: {
    label: "Cancelled",
    tone: "neutral",
    icon: BanIcon,
  },
  REQUEST_ASSIGNED: {
    label: "Assigned",
    tone: "info",
    icon: UserCheckIcon,
  },
  REQUEST_REASSIGNED: {
    label: "Reassigned",
    tone: "info",
    icon: RefreshCwIcon,
  },
  PICKUP_SCHEDULED: {
    label: "Scheduled",
    tone: "info",
    icon: CalendarClockIcon,
  },
  PICKUP_RESCHEDULED: {
    label: "Rescheduled",
    tone: "warning",
    icon: CalendarSyncIcon,
  },
  WASTE_COLLECTED: {
    label: "Collected",
    tone: "success",
    icon: TruckIcon,
  },
  FINAL_FEE_CONFIRMED: {
    label: "Final fee",
    tone: "info",
    icon: WalletIcon,
  },
  PAYMENT_COMPLETED: {
    label: "Payment",
    tone: "success",
    icon: WalletIcon,
  },
  RECYCLING_COMPLETED: {
    label: "Recycling",
    tone: "success",
    icon: RecycleIcon,
  },
  REQUEST_COMPLETED: {
    label: "Completed",
    tone: "success",
    icon: BadgeCheckIcon,
  },
  SYSTEM: {
    label: "Update",
    tone: "neutral",
    icon: InfoIcon,
  },
};

const DEFAULT_TYPE_META: NotificationTypeMeta = NOTIFICATION_TYPE_META.SYSTEM;

/** Defensive lookup so an unknown future type still renders legibly. */
export function getNotificationTypeMeta(type: string): NotificationTypeMeta {
  return (
    (NOTIFICATION_TYPE_META as Record<string, NotificationTypeMeta | undefined>)[type] ??
    DEFAULT_TYPE_META
  );
}
