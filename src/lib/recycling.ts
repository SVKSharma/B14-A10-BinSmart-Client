import { apiFetch, apiFetchData } from "@/lib/api";
import { REQUEST_MAX_GRAMS } from "@/lib/customer-requests";
import {
  formatKgInputFromGrams,
  type OperatorRequestDetail,
  type OperatorRequestItem,
} from "@/lib/operator-requests";
import { formatKgFromGrams } from "@/lib/format";

/**
 * Client contract for the operator recycling workspace. Mirrors
 * `src/services/operator-recycling.ts` on the server. Actual collected weight
 * comes from the saved collection and is never sent; the client only posts
 * recyclable/non-recyclable grams, an optional centre id and notes.
 */

export const OPERATOR_RECYCLING_PAGE_LIMIT = 10;
export const OPERATOR_RECYCLING_SEARCH_MAX = 100;
export const OPERATOR_RECYCLING_NOTES_MAX = 1_000;
export const OPERATOR_RECYCLING_SORT_FIELDS = [
  "paidAt",
  "createdAt",
  "updatedAt",
] as const;

export type OperatorRecyclingSortField =
  (typeof OPERATOR_RECYCLING_SORT_FIELDS)[number];
export type OperatorRecyclingSortOrder = "asc" | "desc";
export type OperatorRecyclingStatusFilter = "all" | "PAID" | "COMPLETED";

export const OPERATOR_RECYCLING_STATUSES = ["PAID", "COMPLETED"] as const;

export const OPERATOR_RECYCLING_SORT_OPTIONS = [
  { value: "paidAt:desc", label: "Recently paid first" },
  { value: "paidAt:asc", label: "Oldest paid first" },
  { value: "updatedAt:desc", label: "Recently updated first" },
  { value: "createdAt:desc", label: "Newest requests first" },
] as const;

export interface OperatorRecyclingCenter {
  id: string;
  name: string;
  address: string;
  description: string;
}

export interface OperatorRecyclingItemProgress {
  id: string;
  categoryName: string;
  categorySlug: string;
  actualGrams: number | null;
  recyclableGrams: number | null;
  nonRecyclableGrams: number | null;
  processingStatus: "PENDING" | "PROCESSED";
}

export interface OperatorRecyclingSummary {
  id: string;
  requestNumber: string;
  status: "PAID" | "COMPLETED";
  paymentStatus: "PAID";
  customer: { name: string; phone: string };
  paidAt: string | null;
  completedAt: string | null;
  itemCount: number;
  processedItemCount: number;
  pendingItemCount: number;
  totalActualGrams: number;
  totalRecyclableGrams: number;
  totalNonRecyclableGrams: number;
  items: OperatorRecyclingItemProgress[];
  createdAt: string;
  updatedAt: string;
}

export interface OperatorRecyclingListResponse {
  data: OperatorRecyclingSummary[];
  meta: { page: number; limit: number; total: number; pages: number };
}

export interface OperatorRecyclingQueryState {
  page: number;
  q: string;
  status: OperatorRecyclingStatusFilter;
  sortBy: OperatorRecyclingSortField;
  sortOrder: OperatorRecyclingSortOrder;
}

export const DEFAULT_OPERATOR_RECYCLING_QUERY: OperatorRecyclingQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "paidAt",
  sortOrder: "desc",
};

export function isOperatorRecyclingSortField(
  value: string,
): value is OperatorRecyclingSortField {
  return (OPERATOR_RECYCLING_SORT_FIELDS as readonly string[]).includes(value);
}

export function recyclingSortOptionValue(
  sortBy: OperatorRecyclingSortField,
  sortOrder: OperatorRecyclingSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseRecyclingSortOptionValue(value: string): {
  sortBy: OperatorRecyclingSortField;
  sortOrder: OperatorRecyclingSortOrder;
} | null {
  const [sortBy, sortOrder] = value.split(":");
  if (
    !isOperatorRecyclingSortField(sortBy ?? "") ||
    (sortOrder !== "asc" && sortOrder !== "desc")
  ) {
    return null;
  }
  return { sortBy: sortBy as OperatorRecyclingSortField, sortOrder };
}

/** Parses `/operator/recycling` URL state; invalid values fall back safely. */
export function parseOperatorRecyclingQuery(
  params: Pick<URLSearchParams, "get">,
): OperatorRecyclingQueryState {
  const q = (params.get("q") ?? "")
    .trim()
    .slice(0, OPERATOR_RECYCLING_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: OperatorRecyclingStatusFilter =
    rawStatus === "PAID" || rawStatus === "COMPLETED" ? rawStatus : "all";
  const rawSortBy = params.get("sortBy");
  const sortBy: OperatorRecyclingSortField = isOperatorRecyclingSortField(
    rawSortBy ?? "",
  )
    ? (rawSortBy as OperatorRecyclingSortField)
    : DEFAULT_OPERATOR_RECYCLING_QUERY.sortBy;
  const sortOrder: OperatorRecyclingSortOrder =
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
export function buildOperatorRecyclingQueryString(
  state: OperatorRecyclingQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_OPERATOR_RECYCLING_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_OPERATOR_RECYCLING_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface OperatorRecyclingListFilters {
  page: number;
  limit?: number;
  q?: string;
  status?: "PAID" | "COMPLETED";
  sortBy?: OperatorRecyclingSortField;
  sortOrder?: OperatorRecyclingSortOrder;
}

export function operatorRecyclingQueryToFilters(
  state: OperatorRecyclingQueryState,
): OperatorRecyclingListFilters {
  return {
    page: state.page,
    limit: OPERATOR_RECYCLING_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    status: state.status === "all" ? undefined : state.status,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildOperatorRecyclingApiQuery(
  filters: OperatorRecyclingListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? OPERATOR_RECYCLING_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.status) params.set("status", filters.status);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

export async function fetchOperatorRecyclingList(
  filters: OperatorRecyclingListFilters,
  signal?: AbortSignal,
): Promise<OperatorRecyclingListResponse> {
  return apiFetch<OperatorRecyclingListResponse>(
    `/api/operator/recycling${buildOperatorRecyclingApiQuery(filters)}`,
    { signal },
  );
}

export async function fetchOperatorRecyclingDetail(
  requestId: string,
  signal?: AbortSignal,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(requestId)}/recycling`,
    { signal },
  );
}

export async function fetchOperatorRecyclingCenters(
  signal?: AbortSignal,
): Promise<OperatorRecyclingCenter[]> {
  return apiFetchData<OperatorRecyclingCenter[]>(
    "/api/operator/recycling-centers",
    { signal },
  );
}

export interface OperatorRecyclingItemPayload {
  recyclableGrams: number;
  nonRecyclableGrams: number;
  recyclingCenterId: string | null;
  processingNotes: string;
}

export async function saveOperatorItemRecycling(
  requestId: string,
  itemId: string,
  payload: OperatorRecyclingItemPayload,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(requestId)}/items/${encodeURIComponent(itemId)}/recycling`,
    { method: "PUT", body: payload },
  );
}

export async function completeOperatorRequest(
  requestId: string,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(requestId)}/complete`,
    { method: "POST", body: {} },
  );
}

/** First server field error message matching a form field. */
export function recyclingFieldError(
  error: { fields?: Array<{ path: string; message: string }> } | null | undefined,
  path: string,
): string | null {
  return error?.fields?.find((field) => field.path === path)?.message ?? null;
}

/** 0–10,000 kg with up to 3 decimals → integer grams (0 allowed), else null. */
export function parseRecyclingKgToGrams(value: string): number | null {
  const raw = value.trim();
  if (!raw) return null;
  const match = /^(\d*)(?:\.(\d{1,3}))?$/.exec(raw);
  if (!match) return null;
  const wholeText = match[1] ?? "";
  const fractionText = match[2] ?? "";
  if (!wholeText && !fractionText) return null;
  const whole = wholeText ? Number(wholeText) : 0;
  const fraction = fractionText ? Number(fractionText.padEnd(3, "0")) : 0;
  const grams = whole * 1000 + fraction;
  if (!Number.isSafeInteger(grams)) return null;
  if (grams < 0 || grams > REQUEST_MAX_GRAMS) return null;
  return grams;
}

export interface RecyclingItemFormValues {
  recyclableKg: string;
  nonRecyclableKg: string;
  recyclingCenterId: string;
  processingNotes: string;
}

function resolveCenterId(
  item: OperatorRequestItem,
  centers: OperatorRecyclingCenter[],
): string {
  if (!item.recyclingCenter) return "";
  return (
    centers.find(
      (center) =>
        center.name === item.recyclingCenter?.name &&
        center.address === item.recyclingCenter?.address,
    )?.id ?? ""
  );
}

/** Prefills the form from the saved server record (empty when pending). */
export function createRecyclingItemFormValues(
  item: OperatorRequestItem,
  centers: OperatorRecyclingCenter[],
): RecyclingItemFormValues {
  return {
    recyclableKg:
      item.recyclableGrams === null
        ? ""
        : formatKgInputFromGrams(item.recyclableGrams),
    nonRecyclableKg:
      item.nonRecyclableGrams === null
        ? ""
        : formatKgInputFromGrams(item.nonRecyclableGrams),
    recyclingCenterId: resolveCenterId(item, centers),
    processingNotes: item.processingNotes ?? "",
  };
}

export interface RecyclingItemFieldErrors {
  recyclableKg: string | null;
  nonRecyclableKg: string | null;
  recyclingCenterId: string | null;
  processingNotes: string | null;
}

/**
 * Validates the form against the item's read-only collected weight and builds
 * the strict payload. Server validation remains authoritative.
 */
export function buildRecyclingItemPayload(
  item: OperatorRequestItem,
  values: RecyclingItemFormValues,
): {
  ok: true;
  payload: OperatorRecyclingItemPayload;
} | {
  ok: false;
  errors: RecyclingItemFieldErrors;
} {
  const errors: RecyclingItemFieldErrors = {
    recyclableKg: null,
    nonRecyclableKg: null,
    recyclingCenterId: null,
    processingNotes: null,
  };
  const actualGrams = item.actualGrams;
  const recyclableRaw = values.recyclableKg.trim();
  const nonRecyclableRaw = values.nonRecyclableKg.trim();
  const recyclableGrams = parseRecyclingKgToGrams(recyclableRaw);
  const nonRecyclableGrams = parseRecyclingKgToGrams(nonRecyclableRaw);

  if (!recyclableRaw) {
    errors.recyclableKg = "Enter the recyclable weight.";
  } else if (recyclableGrams === null) {
    errors.recyclableKg =
      "Enter kilograms with up to 3 decimals (0–10,000 kg).";
  }
  if (!nonRecyclableRaw) {
    errors.nonRecyclableKg = "Enter the non-recyclable weight.";
  } else if (nonRecyclableGrams === null) {
    errors.nonRecyclableKg =
      "Enter kilograms with up to 3 decimals (0–10,000 kg).";
  }

  if (
    actualGrams === null ||
    recyclableGrams === null ||
    nonRecyclableGrams === null
  ) {
    return { ok: false, errors };
  }

  if (recyclableGrams + nonRecyclableGrams !== actualGrams) {
    errors.recyclableKg = `Recyclable and non-recyclable kilograms must add up to the collected weight (${formatKgFromGrams(actualGrams)}).`;
  }

  const processingNotes = values.processingNotes.trim();
  if (!processingNotes) {
    errors.processingNotes = "Processing notes are required.";
  } else if (processingNotes.length > OPERATOR_RECYCLING_NOTES_MAX) {
    errors.processingNotes = `Processing notes must be ${OPERATOR_RECYCLING_NOTES_MAX} characters or fewer.`;
  }

  if (
    errors.recyclableKg ||
    errors.nonRecyclableKg ||
    errors.processingNotes
  ) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    payload: {
      recyclableGrams,
      nonRecyclableGrams,
      recyclingCenterId: values.recyclingCenterId.trim() || null,
      processingNotes,
    },
  };
}

/** True when every stored item can be completed (paid request only). */
export function isRecyclingReadyToComplete(
  request: Pick<OperatorRequestDetail, "status" | "items">,
): boolean {
  return (
    request.status === "PAID" &&
    request.items.length > 0 &&
    request.items.every((item) => item.processingStatus === "PROCESSED")
  );
}
