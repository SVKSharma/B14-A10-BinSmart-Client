import { z } from "zod";
import { apiFetch, apiFetchData } from "@/lib/api";
import {
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/request-status";
import type { PickupTimeSlot } from "@/lib/customer-requests";

/**
 * Client contract for admin collection-request review.
 * Mirrors `src/services/admin-requests.ts` on the server. The server remains
 * the authority for status transitions, assignment eligibility and fees; the
 * client only sends an operator id or a reason.
 */

export const ADMIN_REQUEST_PAGE_LIMIT = 10;
export const ADMIN_REQUEST_SEARCH_MAX = 100;
export const REQUEST_REJECT_REASON_MAX = 1000;
export const REQUEST_CANCEL_REASON_MAX = 500;

export const PAYMENT_STATUSES = [
  "UNPAID",
  "PENDING",
  "PAID",
  "FAILED",
] as const;

export type RequestPaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ADMIN_REQUEST_SORT_FIELDS = [
  "createdAt",
  "preferredDate",
  "updatedAt",
] as const;

export type AdminRequestSortField =
  (typeof ADMIN_REQUEST_SORT_FIELDS)[number];
export type AdminRequestSortOrder = "asc" | "desc";
export type AdminRequestStatusFilter = RequestStatus | "all";
export type AdminRequestPaymentStatusFilter = RequestPaymentStatus | "all";

/** Admin actions allowed by the server state machine. */
export const ADMIN_REQUEST_APPROVABLE_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
];
export const ADMIN_REQUEST_REJECTABLE_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
];
export const ADMIN_REQUEST_REASSIGNABLE_STATUSES: readonly RequestStatus[] = [
  "APPROVED",
  "SCHEDULED",
];
export const ADMIN_REQUEST_CANCELLABLE_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

export function isAdminRequestApprovable(status: string): boolean {
  return (ADMIN_REQUEST_APPROVABLE_STATUSES as readonly string[]).includes(status);
}

export function isAdminRequestRejectable(status: string): boolean {
  return (ADMIN_REQUEST_REJECTABLE_STATUSES as readonly string[]).includes(status);
}

export function isAdminRequestReassignable(status: string): boolean {
  return (ADMIN_REQUEST_REASSIGNABLE_STATUSES as readonly string[]).includes(status);
}

export function isAdminRequestCancellable(status: string): boolean {
  return (ADMIN_REQUEST_CANCELLABLE_STATUSES as readonly string[]).includes(status);
}

export interface AdminRequestImage {
  url: string;
  publicId: string;
}

export interface AdminRequestCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface AdminRequestServiceArea {
  id: string;
  name: string;
  city: string;
}

export interface AdminRequestSchedule {
  pickupDate: string;
  timeSlot: PickupTimeSlot;
  scheduledAt: string;
  updatedAt: string;
}

export interface AdminRequestOperatorSummary {
  id: string;
  name: string;
}

export interface AdminRequestOperator extends AdminRequestOperatorSummary {
  email: string;
  phone: string | null;
  image: string | null;
  active: boolean;
}

export interface AdminRequestItem {
  id: string;
  category: {
    id: string;
    name: string;
    slug: string;
    image: AdminRequestImage;
  };
  unitPricePoishaPerKg: number;
  estimatedGrams: number;
  estimatedLineFeePoisha: number;
  description: string | null;
  wasteImage: AdminRequestImage | null;
  actualGrams: number | null;
  recyclableGrams: number | null;
  nonRecyclableGrams: number | null;
  processingStatus: "PENDING" | "PROCESSED";
  recyclingCenter: { name: string; address: string } | null;
  processingNotes: string | null;
  processedAt: string | null;
}

export interface AdminRequestCollection {
  proofImage: AdminRequestImage | null;
  notes: string | null;
  collectedAt: string | null;
}

export interface AdminRequestCancellation {
  byRole: string;
  reason: string | null;
  at: string;
}

export interface AdminRequestTimelineEntry {
  type: string;
  at: string;
  byRole: string | null;
  message: string | null;
}

/** Mirrors the server `AdminRequestSummaryDto` returned by the admin list. */
export interface AdminRequestSummary {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: RequestPaymentStatus;
  customer: AdminRequestCustomer;
  serviceArea: AdminRequestServiceArea;
  operator: AdminRequestOperatorSummary | null;
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  itemCount: number;
  totalEstimatedGrams: number;
  preferredDate: string;
  preferredTimeSlot: PickupTimeSlot;
  createdAt: string;
  updatedAt: string;
}

/** Mirrors the server `AdminRequestDetailDto`. */
export interface AdminRequestDetail {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: RequestPaymentStatus;
  customer: AdminRequestCustomer;
  serviceArea: AdminRequestServiceArea;
  pickup: {
    addressLine: string;
    preferredDate: string;
    preferredTimeSlot: PickupTimeSlot;
    instructions: string | null;
  };
  items: AdminRequestItem[];
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  operator: AdminRequestOperator | null;
  assignedAt: string | null;
  schedule: AdminRequestSchedule | null;
  collection: AdminRequestCollection | null;
  rejectionReason: string | null;
  rejectedAt: string | null;
  cancellation: AdminRequestCancellation | null;
  paidAt: string | null;
  completedAt: string | null;
  timeline: AdminRequestTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminRequestListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface AdminRequestListResponse {
  data: AdminRequestSummary[];
  meta: AdminRequestListMeta;
}

export interface AdminRequestsQueryState {
  page: number;
  q: string;
  status: AdminRequestStatusFilter;
  paymentStatus: AdminRequestPaymentStatusFilter;
  sortBy: AdminRequestSortField;
  sortOrder: AdminRequestSortOrder;
}

export const DEFAULT_ADMIN_REQUESTS_QUERY: AdminRequestsQueryState = {
  page: 1,
  q: "",
  status: "all",
  paymentStatus: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const ADMIN_REQUEST_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest requests first" },
  { value: "createdAt:asc", label: "Oldest requests first" },
  { value: "preferredDate:asc", label: "Pickup date: soonest" },
  { value: "preferredDate:desc", label: "Pickup date: latest" },
  { value: "updatedAt:desc", label: "Recently updated" },
] as const;

export function adminRequestSortOptionValue(
  sortBy: AdminRequestSortField,
  sortOrder: AdminRequestSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseAdminRequestSortOptionValue(value: string): {
  sortBy: AdminRequestSortField;
  sortOrder: AdminRequestSortOrder;
} | null {
  const [rawSortBy, rawSortOrder] = value.split(":");
  if (
    !(ADMIN_REQUEST_SORT_FIELDS as readonly string[]).includes(rawSortBy ?? "") ||
    (rawSortOrder !== "asc" && rawSortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: rawSortBy as AdminRequestSortField,
    sortOrder: rawSortOrder,
  };
}

export function isAdminRequestSortField(
  value: string,
): value is AdminRequestSortField {
  return (ADMIN_REQUEST_SORT_FIELDS as readonly string[]).includes(value);
}

/** Parses `/admin/requests` URL state; invalid values fall back to defaults. */
export function parseAdminRequestsQuery(
  params: Pick<URLSearchParams, "get">,
): AdminRequestsQueryState {
  const q = (params.get("q") ?? "").trim().slice(0, ADMIN_REQUEST_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: AdminRequestStatusFilter = (
    REQUEST_STATUSES as readonly string[]
  ).includes(rawStatus ?? "")
    ? (rawStatus as RequestStatus)
    : "all";
  const rawPaymentStatus = params.get("paymentStatus");
  const paymentStatus: AdminRequestPaymentStatusFilter = (
    PAYMENT_STATUSES as readonly string[]
  ).includes(rawPaymentStatus ?? "")
    ? (rawPaymentStatus as RequestPaymentStatus)
    : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: AdminRequestSortField = isAdminRequestSortField(rawSortBy ?? "")
    ? (rawSortBy as AdminRequestSortField)
    : DEFAULT_ADMIN_REQUESTS_QUERY.sortBy;
  const sortOrder: AdminRequestSortOrder =
    params.get("sortOrder") === "asc" ? "asc" : "desc";

  const rawPage = params.get("page");
  const parsedPage =
    rawPage !== null && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 10_000
      ? parsedPage
      : 1;

  return { page, q, status, paymentStatus, sortBy, sortOrder };
}

/** Canonical query string; defaults are omitted so the default URL stays clean. */
export function buildAdminRequestsQueryString(
  state: AdminRequestsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.paymentStatus !== "all") {
    params.set("paymentStatus", state.paymentStatus);
  }
  if (state.sortBy !== DEFAULT_ADMIN_REQUESTS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_ADMIN_REQUESTS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface AdminRequestListFilters {
  page: number;
  limit?: number;
  q?: string;
  status?: RequestStatus;
  paymentStatus?: RequestPaymentStatus;
  sortBy?: AdminRequestSortField;
  sortOrder?: AdminRequestSortOrder;
}

export function adminRequestsQueryToFilters(
  state: AdminRequestsQueryState,
): AdminRequestListFilters {
  return {
    page: state.page,
    limit: ADMIN_REQUEST_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    status: state.status === "all" ? undefined : state.status,
    paymentStatus:
      state.paymentStatus === "all" ? undefined : state.paymentStatus,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildAdminRequestsApiQuery(
  filters: AdminRequestListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? ADMIN_REQUEST_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.status) params.set("status", filters.status);
  if (filters.paymentStatus) params.set("paymentStatus", filters.paymentStatus);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

/** All customers' requests from `GET /api/admin/requests`. */
export async function fetchAdminRequests(
  filters: AdminRequestListFilters,
  signal?: AbortSignal,
): Promise<AdminRequestListResponse> {
  return apiFetch<AdminRequestListResponse>(
    `/api/admin/requests${buildAdminRequestsApiQuery(filters)}`,
    { signal },
  );
}

/** Full admin request detail from `GET /api/admin/requests/:id`. */
export async function fetchAdminRequest(
  id: string,
  signal?: AbortSignal,
): Promise<AdminRequestDetail> {
  return apiFetchData<AdminRequestDetail>(
    `/api/admin/requests/${encodeURIComponent(id)}`,
    { signal },
  );
}

/** Strict action payloads: only an operator id or a reason is ever sent. */
export interface AdminRequestAssignPayload {
  operatorId: string;
}

export interface AdminRequestReasonPayload {
  reason: string;
}

export async function approveAdminRequest(
  id: string,
  operatorId: string,
): Promise<AdminRequestDetail> {
  return apiFetchData<AdminRequestDetail>(
    `/api/admin/requests/${encodeURIComponent(id)}/approve`,
    { method: "POST", body: { operatorId } satisfies AdminRequestAssignPayload },
  );
}

export async function reassignAdminRequest(
  id: string,
  operatorId: string,
): Promise<AdminRequestDetail> {
  return apiFetchData<AdminRequestDetail>(
    `/api/admin/requests/${encodeURIComponent(id)}/reassign`,
    { method: "POST", body: { operatorId } satisfies AdminRequestAssignPayload },
  );
}

export async function rejectAdminRequest(
  id: string,
  reason: string,
): Promise<AdminRequestDetail> {
  return apiFetchData<AdminRequestDetail>(
    `/api/admin/requests/${encodeURIComponent(id)}/reject`,
    { method: "POST", body: { reason } satisfies AdminRequestReasonPayload },
  );
}

export async function cancelAdminRequest(
  id: string,
  reason: string,
): Promise<AdminRequestDetail> {
  return apiFetchData<AdminRequestDetail>(
    `/api/admin/requests/${encodeURIComponent(id)}/cancel`,
    { method: "POST", body: { reason } satisfies AdminRequestReasonPayload },
  );
}

const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i;

export const adminRequestAssignFormSchema = z.object({
  operatorId: z
    .string({ error: "Select an active operator." })
    .trim()
    .regex(OBJECT_ID_PATTERN, "Select an active operator."),
});

export type AdminRequestAssignFormValues = z.infer<
  typeof adminRequestAssignFormSchema
>;

export const adminRequestRejectFormSchema = z.object({
  reason: z
    .string({ error: "Rejection reason is required." })
    .trim()
    .min(1, "Enter a reason for rejecting this request.")
    .max(
      REQUEST_REJECT_REASON_MAX,
      `Rejection reason must be ${REQUEST_REJECT_REASON_MAX} characters or fewer.`,
    ),
});

export type AdminRequestRejectFormValues = z.infer<
  typeof adminRequestRejectFormSchema
>;

export const adminRequestCancelFormSchema = z.object({
  reason: z
    .string({ error: "Cancellation reason is required." })
    .trim()
    .min(1, "Enter a reason for cancelling this request.")
    .max(
      REQUEST_CANCEL_REASON_MAX,
      `Cancellation reason must be ${REQUEST_CANCEL_REASON_MAX} characters or fewer.`,
    ),
});

export type AdminRequestCancelFormValues = z.infer<
  typeof adminRequestCancelFormSchema
>;

/** Returns the first server field error message matching a form field. */
export function adminRequestFieldError(
  error: { fields?: Array<{ path: string; message: string }> } | null | undefined,
  path: string,
): string | null {
  return error?.fields?.find((field) => field.path === path)?.message ?? null;
}
