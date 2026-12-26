import { z } from "zod";
import { apiFetch, apiFetchData } from "@/lib/api";
import {
  nameSchema,
  normalizeName,
  normalizePhone,
  phoneSchema,
  strongPasswordSchema,
} from "@/lib/validation";

export const ADMIN_OPERATOR_PAGE_LIMIT = 10;
export const ADMIN_OPERATORS_SEARCH_MAX = 100;

export const ADMIN_OPERATOR_SORT_FIELDS = [
  "name",
  "email",
  "active",
  "createdAt",
  "updatedAt",
] as const;

export type AdminOperatorSortField =
  (typeof ADMIN_OPERATOR_SORT_FIELDS)[number];
export type AdminOperatorSortOrder = "asc" | "desc";
export type AdminOperatorStatusFilter = "all" | "active" | "inactive";

/** Assigned request statuses that block deactivation (mirrors the server). */
export const ACTIVE_ASSIGNMENT_STATUSES = [
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
] as const;

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: "Unpaid",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
};

export const PICKUP_TIME_SLOT_LABELS: Record<string, string> = {
  MORNING: "Morning · 8am–12pm",
  AFTERNOON: "Afternoon · 12–4pm",
  EVENING: "Evening · 4–8pm",
};

/** Mirrors the server `AdminOperatorDto` in list responses. */
export interface AdminOperator {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  image: string | null;
  active: boolean;
  mustChangePassword: boolean;
  disabledAt: string | null;
  /** Lifetime count of requests ever assigned to this operator. */
  assignedRequests: number;
  /** Count of assigned requests still in a blocking, non-terminal status. */
  activeAssignments: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOperatorStats {
  totalAssigned: number;
  activeAssignments: number;
  completedRequests: number;
  collectedRequests: number;
  collectedGrams: number;
  recyclableGrams: number;
  nonRecyclableGrams: number;
}

export interface AdminOperatorAssignedRequest {
  id: string;
  requestNumber: string;
  status: string;
  paymentStatus: string;
  customerName: string;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  itemCount: number;
  totalEstimatedGrams: number;
  collectedGrams: number;
  assignedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Mirrors the server `AdminOperatorDetailDto` (detail + stats + history). */
export interface AdminOperatorDetail extends AdminOperator {
  stats: AdminOperatorStats;
  recentAssignedRequests: AdminOperatorAssignedRequest[];
  hasMoreAssignedRequests: boolean;
}

export interface AdminOperatorListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  counts: { all: number; active: number; inactive: number };
}

export interface AdminOperatorListResponse {
  data: AdminOperator[];
  meta: AdminOperatorListMeta;
}

export interface AdminOperatorCreatePayload {
  name: string;
  email: string;
  phone: string;
  temporaryPassword: string;
  imageUploadId?: string;
}

export interface AdminOperatorUpdatePayload {
  name?: string;
  phone?: string;
  imageUploadId?: string | null;
}

export interface AdminOperatorsQueryState {
  page: number;
  q: string;
  status: AdminOperatorStatusFilter;
  sortBy: AdminOperatorSortField;
  sortOrder: AdminOperatorSortOrder;
}

export const DEFAULT_ADMIN_OPERATORS_QUERY: AdminOperatorsQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const ADMIN_OPERATOR_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "updatedAt:asc", label: "Least recently updated" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
  { value: "email:asc", label: "Email A–Z" },
  { value: "email:desc", label: "Email Z–A" },
  { value: "active:desc", label: "Active first" },
  { value: "active:asc", label: "Inactive first" },
] as const;

/** Parses `/admin/operators` URL state; invalid values fall back to defaults. */
export function parseAdminOperatorsQuery(
  params: Pick<URLSearchParams, "get">,
): AdminOperatorsQueryState {
  const q = (params.get("q") ?? "").trim().slice(0, ADMIN_OPERATORS_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: AdminOperatorStatusFilter =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: AdminOperatorSortField = (
    ADMIN_OPERATOR_SORT_FIELDS as readonly string[]
  ).includes(rawSortBy ?? "")
    ? (rawSortBy as AdminOperatorSortField)
    : DEFAULT_ADMIN_OPERATORS_QUERY.sortBy;
  const sortOrder: AdminOperatorSortOrder =
    params.get("sortOrder") === "asc" ? "asc" : "desc";

  const rawPage = params.get("page");
  const parsedPage =
    rawPage !== null && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 10_000
      ? parsedPage
      : 1;

  return { page, q, status, sortBy, sortOrder };
}

/** Canonical query string; defaults are omitted so the default URL stays clean. */
export function buildAdminOperatorsQueryString(
  state: AdminOperatorsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_ADMIN_OPERATORS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_ADMIN_OPERATORS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface AdminOperatorListFilters {
  page: number;
  limit?: number;
  q?: string;
  active?: boolean;
  sortBy?: AdminOperatorSortField;
  sortOrder?: AdminOperatorSortOrder;
}

export function adminOperatorsQueryToFilters(
  state: AdminOperatorsQueryState,
): AdminOperatorListFilters {
  return {
    page: state.page,
    limit: ADMIN_OPERATOR_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    active:
      state.status === "active"
        ? true
        : state.status === "inactive"
          ? false
          : undefined,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildAdminOperatorsApiQuery(
  filters: AdminOperatorListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set(
    "limit",
    String(filters.limit ?? ADMIN_OPERATOR_PAGE_LIMIT),
  );
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.active === true) params.set("active", "true");
  if (filters.active === false) params.set("active", "false");
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

export async function fetchAdminOperators(
  filters: AdminOperatorListFilters,
  signal?: AbortSignal,
): Promise<AdminOperatorListResponse> {
  return apiFetch<AdminOperatorListResponse>(
    `/api/admin/operators${buildAdminOperatorsApiQuery(filters)}`,
    { signal },
  );
}

export async function fetchAdminOperator(
  id: string,
  signal?: AbortSignal,
): Promise<AdminOperatorDetail> {
  return apiFetchData<AdminOperatorDetail>(
    `/api/admin/operators/${encodeURIComponent(id)}`,
    { signal },
  );
}

export async function createAdminOperator(
  payload: AdminOperatorCreatePayload,
): Promise<AdminOperatorDetail> {
  return apiFetchData<AdminOperatorDetail>("/api/admin/operators", {
    method: "POST",
    body: payload,
  });
}

export async function updateAdminOperator(
  id: string,
  payload: AdminOperatorUpdatePayload,
): Promise<AdminOperatorDetail> {
  return apiFetchData<AdminOperatorDetail>(
    `/api/admin/operators/${encodeURIComponent(id)}`,
    { method: "PATCH", body: payload },
  );
}

export async function setAdminOperatorActive(
  id: string,
  active: boolean,
): Promise<AdminOperatorDetail> {
  return apiFetchData<AdminOperatorDetail>(
    `/api/admin/operators/${encodeURIComponent(id)}/${active ? "activate" : "deactivate"}`,
    { method: "POST" },
  );
}

export async function deleteAdminOperator(
  id: string,
): Promise<{ id: string; deleted: true }> {
  return apiFetchData<{ id: string; deleted: true }>(
    `/api/admin/operators/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export function operatorSortOptionValue(
  sortBy: AdminOperatorSortField,
  sortOrder: AdminOperatorSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseOperatorSortOptionValue(value: string): {
  sortBy: AdminOperatorSortField;
  sortOrder: AdminOperatorSortOrder;
} | null {
  const [rawSortBy, rawSortOrder] = value.split(":");
  if (
    !(ADMIN_OPERATOR_SORT_FIELDS as readonly string[]).includes(rawSortBy ?? "") ||
    (rawSortOrder !== "asc" && rawSortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: rawSortBy as AdminOperatorSortField,
    sortOrder: rawSortOrder,
  };
}

export function operatorPaymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status] ?? status;
}

export function operatorPickupSlotLabel(slot: string | null): string {
  if (!slot) return "—";
  return PICKUP_TIME_SLOT_LABELS[slot] ?? slot;
}

/** Display phone for an operator row; legacy records may have no phone. */
export function operatorPhone(operator: Pick<AdminOperator, "phone">): string {
  return operator.phone ?? "—";
}

export function operatorInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return "OP";
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

const operatorEmailSchema = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .max(320, "Email must be 320 characters or fewer.")
  .transform((value) => value.toLowerCase())
  .pipe(z.email("Enter a valid email address."));

export const adminOperatorCreateFormSchema = z.object({
  name: nameSchema,
  email: operatorEmailSchema,
  phone: phoneSchema,
  temporaryPassword: strongPasswordSchema,
});

export type AdminOperatorCreateFormValues = z.infer<
  typeof adminOperatorCreateFormSchema
>;

export const adminOperatorEditFormSchema = z.object({
  name: nameSchema,
  phone: phoneSchema,
});

export type AdminOperatorEditFormValues = z.infer<
  typeof adminOperatorEditFormSchema
>;

export const EMPTY_OPERATOR_CREATE_VALUES: AdminOperatorCreateFormValues = {
  name: "",
  email: "",
  phone: "",
  temporaryPassword: "",
};

export function toOperatorEditFormValues(
  operator: Pick<AdminOperator, "name" | "phone">,
): AdminOperatorEditFormValues {
  return {
    name: operator.name,
    phone: operator.phone ?? "",
  };
}

export function buildOperatorCreatePayload(
  values: AdminOperatorCreateFormValues,
  imageUploadId?: string | null,
): AdminOperatorCreatePayload {
  const payload: AdminOperatorCreatePayload = {
    name: normalizeName(values.name) ?? values.name.trim(),
    email: values.email.trim().toLowerCase(),
    phone: normalizePhone(values.phone) ?? values.phone.trim(),
    temporaryPassword: values.temporaryPassword,
  };
  if (imageUploadId) payload.imageUploadId = imageUploadId;
  return payload;
}

/**
 * Sends only fields that changed from the saved record. A newly uploaded image
 * is always sent; clearing the existing photo sends `imageUploadId: null`.
 */
export function buildOperatorUpdatePayload(
  initial: Pick<AdminOperator, "name" | "phone" | "image">,
  values: AdminOperatorEditFormValues,
  imageChange: { uploadedId: string | null; clearedExisting: boolean },
): AdminOperatorUpdatePayload {
  const payload: AdminOperatorUpdatePayload = {};

  const name = normalizeName(values.name) ?? values.name.trim();
  if (name !== initial.name) payload.name = name;

  const phone = normalizePhone(values.phone) ?? values.phone.trim();
  if (phone !== (initial.phone ?? "")) payload.phone = phone;

  if (imageChange.uploadedId) {
    payload.imageUploadId = imageChange.uploadedId;
  } else if (imageChange.clearedExisting && initial.image) {
    payload.imageUploadId = null;
  }

  return payload;
}
