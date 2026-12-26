import { z } from "zod";
import { apiFetch, apiFetchData } from "@/lib/api";
import {
  PICKUP_TIME_SLOTS,
  PICKUP_TIME_SLOT_OPTIONS,
  REQUEST_MAX_GRAMS,
  dhakaDateString,
  estimateLineFeePoisha,
  isDhakaDateTodayOrEarlier,
  isDhakaDateTodayOrLater,
  isValidDateOnly,
  parseWeightKgToGrams,
  pickupTimeSlotLabel,
  type PickupTimeSlot,
} from "@/lib/customer-requests";
import {
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/request-status";
import { formatDhakaDate } from "@/lib/format";

/**
 * Client contract for the operator's assigned-request workspace.
 * Mirrors `src/services/operator-requests.ts` on the server. The server remains
 * the authority for ownership, schedule state transitions, fees and
 * notifications; the client only sends `{ pickupDate, timeSlot }`.
 */

export const OPERATOR_REQUEST_PAGE_LIMIT = 10;
export const OPERATOR_REQUEST_SEARCH_MAX = 100;
export const OPERATOR_REQUEST_SORT_FIELDS = [
  "createdAt",
  "preferredDate",
  "updatedAt",
] as const;

export type OperatorRequestSortField =
  (typeof OPERATOR_REQUEST_SORT_FIELDS)[number];
export type OperatorRequestSortOrder = "asc" | "desc";
export type OperatorRequestStatusFilter = RequestStatus | "all";

/** Schedule is allowed only while the request is assigned and pre-collection. */
export const OPERATOR_REQUEST_SCHEDULABLE_STATUSES: readonly RequestStatus[] = [
  "APPROVED",
  "SCHEDULED",
];

export function isOperatorRequestSchedulable(status: string): boolean {
  return (OPERATOR_REQUEST_SCHEDULABLE_STATUSES as readonly string[]).includes(
    status,
  );
}

export function isOperatorRequestReschedulable(status: string): boolean {
  return status === "SCHEDULED";
}

/** Collection can be recorded while SCHEDULED (first save) or corrected while COLLECTED. */
export const OPERATOR_REQUEST_COLLECTABLE_STATUSES: readonly RequestStatus[] = [
  "SCHEDULED",
  "COLLECTED",
];

export function isOperatorRequestCollectable(status: string): boolean {
  return (OPERATOR_REQUEST_COLLECTABLE_STATUSES as readonly string[]).includes(
    status,
  );
}

/** A recorded collection can be corrected only until the final fee is confirmed. */
export function isOperatorRequestCollectionCorrectable(status: string): boolean {
  return status === "COLLECTED";
}

/** The final fee can be confirmed only while the request is COLLECTED. */
export function isOperatorRequestFeeConfirmable(status: string): boolean {
  return status === "COLLECTED";
}

export const OPERATOR_COLLECTION_NOTES_MAX = 1_000;

export interface OperatorRequestImage {
  url: string;
  publicId: string;
}

export interface OperatorRequestCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface OperatorRequestServiceArea {
  id: string;
  name: string;
  city: string;
}

export interface OperatorRequestSchedule {
  pickupDate: string;
  timeSlot: PickupTimeSlot;
  scheduledAt: string;
  updatedAt: string;
}

export interface OperatorRequestCategory {
  name: string;
  slug: string;
  estimatedGrams: number;
}

export interface OperatorRequestItem {
  id: string;
  category: {
    id: string;
    name: string;
    slug: string;
    image: OperatorRequestImage;
  };
  unitPricePoishaPerKg: number;
  estimatedGrams: number;
  estimatedLineFeePoisha: number;
  /** Server-calculated actual weight × saved unit price line fee; null before collection. */
  actualLineFeePoisha: number | null;
  description: string | null;
  wasteImage: OperatorRequestImage | null;
  actualGrams: number | null;
  recyclableGrams: number | null;
  nonRecyclableGrams: number | null;
  processingStatus: "PENDING" | "PROCESSED";
  recyclingCenter: { name: string; address: string } | null;
  processingNotes: string | null;
  processedAt: string | null;
}

export interface OperatorRequestCollection {
  proofImage: OperatorRequestImage | null;
  notes: string | null;
  collectedAt: string | null;
}

export interface OperatorRequestCancellation {
  byRole: string;
  reason: string | null;
  at: string;
}

export interface OperatorRequestTimelineEntry {
  type: string;
  at: string;
  byRole: string | null;
  message: string | null;
}

/** Mirrors the server `OperatorRequestSummaryDto` returned by the list. */
export interface OperatorRequestSummary {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: string;
  customer: OperatorRequestCustomer;
  serviceArea: OperatorRequestServiceArea;
  pickup: {
    addressLine: string;
    preferredDate: string;
    preferredTimeSlot: PickupTimeSlot;
  };
  categories: OperatorRequestCategory[];
  itemCount: number;
  totalEstimatedGrams: number;
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  schedule: OperatorRequestSchedule | null;
  assignedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Mirrors the server `OperatorRequestDetailDto`. */
export interface OperatorRequestDetail {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: string;
  customer: OperatorRequestCustomer;
  serviceArea: OperatorRequestServiceArea;
  pickup: {
    addressLine: string;
    preferredDate: string;
    preferredTimeSlot: PickupTimeSlot;
    instructions: string | null;
  };
  items: OperatorRequestItem[];
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  schedule: OperatorRequestSchedule | null;
  assignedAt: string | null;
  collection: OperatorRequestCollection | null;
  cancellation: OperatorRequestCancellation | null;
  paidAt: string | null;
  completedAt: string | null;
  timeline: OperatorRequestTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface OperatorRequestListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface OperatorRequestListResponse {
  data: OperatorRequestSummary[];
  meta: OperatorRequestListMeta;
}

export interface OperatorRequestsQueryState {
  page: number;
  q: string;
  status: OperatorRequestStatusFilter;
  sortBy: OperatorRequestSortField;
  sortOrder: OperatorRequestSortOrder;
}

export const DEFAULT_OPERATOR_REQUESTS_QUERY: OperatorRequestsQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const OPERATOR_REQUEST_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest requests first" },
  { value: "createdAt:asc", label: "Oldest requests first" },
  { value: "preferredDate:asc", label: "Pickup date: soonest" },
  { value: "preferredDate:desc", label: "Pickup date: latest" },
  { value: "updatedAt:desc", label: "Recently updated" },
] as const;

export function operatorRequestSortOptionValue(
  sortBy: OperatorRequestSortField,
  sortOrder: OperatorRequestSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseOperatorRequestSortOptionValue(value: string): {
  sortBy: OperatorRequestSortField;
  sortOrder: OperatorRequestSortOrder;
} | null {
  const [rawSortBy, rawSortOrder] = value.split(":");
  if (
    !(OPERATOR_REQUEST_SORT_FIELDS as readonly string[]).includes(
      rawSortBy ?? "",
    ) ||
    (rawSortOrder !== "asc" && rawSortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: rawSortBy as OperatorRequestSortField,
    sortOrder: rawSortOrder,
  };
}

export function isOperatorRequestSortField(
  value: string,
): value is OperatorRequestSortField {
  return (OPERATOR_REQUEST_SORT_FIELDS as readonly string[]).includes(value);
}

/** Parses `/operator/requests` URL state; invalid values fall back to defaults. */
export function parseOperatorRequestsQuery(
  params: Pick<URLSearchParams, "get">,
): OperatorRequestsQueryState {
  const q = (params.get("q") ?? "")
    .trim()
    .slice(0, OPERATOR_REQUEST_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: OperatorRequestStatusFilter = (
    REQUEST_STATUSES as readonly string[]
  ).includes(rawStatus ?? "")
    ? (rawStatus as RequestStatus)
    : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: OperatorRequestSortField = isOperatorRequestSortField(
    rawSortBy ?? "",
  )
    ? (rawSortBy as OperatorRequestSortField)
    : DEFAULT_OPERATOR_REQUESTS_QUERY.sortBy;
  const sortOrder: OperatorRequestSortOrder =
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
export function buildOperatorRequestsQueryString(
  state: OperatorRequestsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_OPERATOR_REQUESTS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_OPERATOR_REQUESTS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface OperatorRequestListFilters {
  page: number;
  limit?: number;
  q?: string;
  status?: RequestStatus;
  sortBy?: OperatorRequestSortField;
  sortOrder?: OperatorRequestSortOrder;
}

export function operatorRequestsQueryToFilters(
  state: OperatorRequestsQueryState,
): OperatorRequestListFilters {
  return {
    page: state.page,
    limit: OPERATOR_REQUEST_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    status: state.status === "all" ? undefined : state.status,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildOperatorRequestsApiQuery(
  filters: OperatorRequestListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set(
    "limit",
    String(filters.limit ?? OPERATOR_REQUEST_PAGE_LIMIT),
  );
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.status) params.set("status", filters.status);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

/** The signed-in operator's assigned requests from `GET /api/operator/requests`. */
export async function fetchOperatorRequests(
  filters: OperatorRequestListFilters,
  signal?: AbortSignal,
): Promise<OperatorRequestListResponse> {
  return apiFetch<OperatorRequestListResponse>(
    `/api/operator/requests${buildOperatorRequestsApiQuery(filters)}`,
    { signal },
  );
}

/** Full assigned request detail from `GET /api/operator/requests/:id`. */
export async function fetchOperatorRequest(
  id: string,
  signal?: AbortSignal,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(id)}`,
    { signal },
  );
}

/** Strict schedule payload: only the confirmed pickup date and time slot. */
export interface OperatorRequestSchedulePayload {
  pickupDate: string;
  timeSlot: PickupTimeSlot;
}

export async function scheduleOperatorRequest(
  id: string,
  payload: OperatorRequestSchedulePayload,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(id)}/schedule`,
    {
      method: "POST",
      body: {
        pickupDate: payload.pickupDate,
        timeSlot: payload.timeSlot,
      } satisfies OperatorRequestSchedulePayload,
    },
  );
}

export interface OperatorRequestCollectionItemPayload {
  itemId: string;
  actualGrams: number;
}

/**
 * Strict collection payload sent to `POST /api/operator/requests/:id/collection`.
 * Only item ids + actual grams, the collection date, optional notes and an
 * optional proof upload id (`null` removes the saved proof; omitted keeps it).
 * Unit prices and final totals are always calculated by the server.
 */
export interface OperatorRequestCollectionPayload {
  items: OperatorRequestCollectionItemPayload[];
  collectedDate: string;
  notes?: string | null;
  proofImageUploadId?: string | null;
}

export async function recordOperatorCollection(
  id: string,
  payload: OperatorRequestCollectionPayload,
): Promise<OperatorRequestDetail> {
  const body: OperatorRequestCollectionPayload = {
    items: payload.items.map((item) => ({
      itemId: item.itemId,
      actualGrams: item.actualGrams,
    })),
    collectedDate: payload.collectedDate,
  };
  if (payload.notes !== undefined) body.notes = payload.notes;
  if (payload.proofImageUploadId !== undefined) {
    body.proofImageUploadId = payload.proofImageUploadId;
  }
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(id)}/collection`,
    { method: "POST", body: body satisfies OperatorRequestCollectionPayload },
  );
}

/** Confirms the server-calculated final fee (COLLECTED → AWAITING_PAYMENT). */
export async function confirmOperatorFinalFee(
  id: string,
): Promise<OperatorRequestDetail> {
  return apiFetchData<OperatorRequestDetail>(
    `/api/operator/requests/${encodeURIComponent(id)}/confirm-fee`,
    { method: "POST", body: {} },
  );
}

export const operatorRequestScheduleFormSchema = z.object({
  pickupDate: z
    .string({ error: "Choose a confirmed pickup date." })
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({
          code: "custom",
          message: "Choose a confirmed pickup date.",
        });
        return;
      }
      if (!isValidDateOnly(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid pickup date.",
        });
        return;
      }
      if (!isDhakaDateTodayOrLater(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Pickup date must be today or later (Asia/Dhaka).",
        });
      }
    }),
  timeSlot: z.enum(PICKUP_TIME_SLOTS, {
    error: "Choose a valid pickup time slot.",
  }),
});

export type OperatorRequestScheduleFormValues = z.infer<
  typeof operatorRequestScheduleFormSchema
>;

export function createOperatorRequestScheduleValues(
  request: Pick<
    OperatorRequestDetail,
    "pickup" | "schedule"
  >,
): OperatorRequestScheduleFormValues {
  const preferredDate = request.pickup.preferredDate;
  const defaultDate = request.schedule
    ? request.schedule.pickupDate
    : isValidDateOnly(preferredDate) && isDhakaDateTodayOrLater(preferredDate)
      ? preferredDate
      : dhakaDateString();
  return {
    pickupDate: defaultDate,
    timeSlot: request.schedule?.timeSlot ?? request.pickup.preferredTimeSlot,
  };
}

/** Returns the first server field error message matching a form field. */
export function operatorRequestFieldError(
  error: { fields?: Array<{ path: string; message: string }> } | null | undefined,
  path: string,
): string | null {
  return error?.fields?.find((field) => field.path === path)?.message ?? null;
}

/** "28 Dec 2026 · Morning · 8am–12pm" — used for schedule summaries in the UI. */
export function operatorScheduleLabel(
  schedule: Pick<OperatorRequestSchedule, "pickupDate" | "timeSlot"> | null,
): string {
  if (!schedule) return "Not scheduled";
  return `${formatDhakaDate(schedule.pickupDate)} · ${pickupTimeSlotLabel(
    schedule.timeSlot,
  )}`;
}

/** Pickup window for a slot, e.g. "8:00 am – 12:00 pm". */
export function pickupTimeSlotWindow(slot: string | null | undefined): string {
  return (
    PICKUP_TIME_SLOT_OPTIONS.find((option) => option.value === slot)?.window ??
    "—"
  );
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Date-only label without Dhaka timezone shifting, e.g. "28 Dec 2026".
 * Falls back to the raw string for unexpected input.
 */
export function formatDateOnlyLabel(value: string): string {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) return value;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** "28 Dec 2026, Morning (08:00–12:00)" — mirrors the server schedule label. */
export function operatorScheduleConfirmationLabel(
  schedule: Pick<OperatorRequestSchedule, "pickupDate" | "timeSlot">,
): string {
  const suffix =
    schedule.timeSlot === "MORNING"
      ? "Morning (08:00–12:00)"
      : schedule.timeSlot === "AFTERNOON"
        ? "Afternoon (12:00–16:00)"
        : schedule.timeSlot === "EVENING"
          ? "Evening (16:00–20:00)"
          : schedule.timeSlot;
  return `${formatDateOnlyLabel(schedule.pickupDate)}, ${suffix}`;
}

/* -------------------------------------------------------------------------- */
/* Section 20 — collection recording, corrections and final fee confirmation  */
/* -------------------------------------------------------------------------- */

/**
 * Form values while the operator is typing. Weights are kilogram strings
 * (0.001–10,000 kg, up to 3 decimals) converted to integer grams on submit;
 * prices and totals are never form inputs.
 */
export interface OperatorCollectionFormValues {
  /** Actual collected weight in kg, keyed by request item id. */
  weightsKg: Record<string, string>;
  /** `YYYY-MM-DD` collection date in Asia/Dhaka; today or earlier. */
  collectedDate: string;
  notes: string;
}

/** `YYYY-MM-DD` for a saved collection timestamp in Asia/Dhaka (or null). */
export function operatorCollectionDateValue(
  collectedAt: string | null | undefined,
): string | null {
  if (!collectedAt) return null;
  const date = new Date(collectedAt);
  if (Number.isNaN(date.getTime())) return null;
  return dhakaDateString(date);
}

/**
 * Prefills the collection form: saved actual weights (in kg) and collection
 * date when correcting an already COLLECTED request, else blank weights and
 * today's Dhaka date for a first recording.
 */
export function createOperatorCollectionFormValues(
  request: Pick<
    OperatorRequestDetail,
    "items" | "collection" | "status"
  >,
): OperatorCollectionFormValues {
  const weightsKg: Record<string, string> = {};
  for (const item of request.items) {
    weightsKg[item.id] =
      item.actualGrams === null
        ? ""
        : formatKgInputFromGrams(item.actualGrams);
  }
  const savedDate = operatorCollectionDateValue(
    request.collection?.collectedAt ?? null,
  );
  return {
    weightsKg,
    collectedDate:
      request.status === "COLLECTED" && savedDate && isValidDateOnly(savedDate)
        ? savedDate
        : dhakaDateString(),
    notes:
      request.status === "COLLECTED" ? (request.collection?.notes ?? "") : "",
  };
}

/** 1250 g → "1.25"; 1500 g → "1.5"; 1000 g → "1". Exact, no float math. */
export function formatKgInputFromGrams(grams: number): string {
  if (!Number.isSafeInteger(grams) || grams < 0) return "";
  const whole = Math.floor(grams / 1000);
  const fraction = String(grams % 1000)
    .padStart(3, "0")
    .replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : String(whole);
}

export interface OperatorCollectionPreviewLine {
  itemId: string;
  grams: number | null;
  lineFeePoisha: number | null;
}

export interface OperatorCollectionPreview {
  lines: OperatorCollectionPreviewLine[];
  totalGrams: number;
  totalFeePoisha: number | null;
  allValid: boolean;
}

/**
 * Display-only preview of the final fee from the typed kilogram values and
 * the request's saved unit prices. The server recalculates the authoritative
 * fee on every save; this preview is never sent.
 */
export function previewOperatorCollectionFee(
  request: Pick<OperatorRequestDetail, "items">,
  weightsKg: Record<string, string>,
): OperatorCollectionPreview {
  const lines = request.items.map((item) => {
    const raw = weightsKg[item.id] ?? "";
    const grams = parseWeightKgToGrams(raw);
    return {
      itemId: item.id,
      grams,
      lineFeePoisha:
        grams === null
          ? null
          : estimateLineFeePoisha(grams, item.unitPricePoishaPerKg),
    };
  });
  const totalGrams = lines.reduce((total, line) => total + (line.grams ?? 0), 0);
  const allValid =
    lines.length > 0 && lines.every((line) => line.grams !== null);
  const totalFeePoisha = allValid
    ? lines.reduce((total, line) => total + (line.lineFeePoisha ?? 0), 0)
    : null;
  return { lines, totalGrams, totalFeePoisha, allValid };
}

/**
 * Validates form values against the request items and builds the strict
 * collection payload. Unknown item keys are ignored; missing/unknown-safe
 * weights and invalid dates return friendly field errors.
 */
export function buildOperatorCollectionPayload(
  request: Pick<OperatorRequestDetail, "items">,
  values: OperatorCollectionFormValues,
  proofImageUploadId?: string | null,
): {
  ok: true;
  payload: OperatorRequestCollectionPayload;
} | {
  ok: false;
  itemErrors: Record<string, string>;
  collectedDateError: string | null;
  notesError: string | null;
} {
  const itemErrors: Record<string, string> = {};
  const items: OperatorRequestCollectionItemPayload[] = [];
  for (const item of request.items) {
    const raw = (values.weightsKg[item.id] ?? "").trim();
    let message: string | null = null;
    if (!raw) {
      message = "Enter the actual collected weight.";
    } else if (!/^(\d*)(?:\.(\d{1,3}))?$/.test(raw)) {
      message = "Enter 0.001–10,000 kg in numerals with up to 3 decimals.";
    } else {
      const grams = parseWeightKgToGrams(raw);
      if (grams === null) {
        message = "Enter 0.001–10,000 kg in numerals with up to 3 decimals.";
      } else if (grams > REQUEST_MAX_GRAMS) {
        message = "Actual weight cannot exceed 10,000 kg.";
      } else {
        items.push({ itemId: item.id, actualGrams: grams });
      }
    }
    if (message) itemErrors[item.id] = message;
  }

  const collectedDate = values.collectedDate.trim();
  let collectedDateError: string | null = null;
  if (!collectedDate) {
    collectedDateError = "Choose the collection date.";
  } else if (!isValidDateOnly(collectedDate)) {
    collectedDateError = "Enter a valid collection date.";
  } else if (!isDhakaDateTodayOrEarlier(collectedDate)) {
    collectedDateError = "Collection date must be today or earlier (Asia/Dhaka).";
  }

  const notes = values.notes.trim();
  let notesError: string | null = null;
  if (notes.length > OPERATOR_COLLECTION_NOTES_MAX) {
    notesError = `Collection notes must be ${OPERATOR_COLLECTION_NOTES_MAX} characters or fewer.`;
  }

  if (
    Object.keys(itemErrors).length > 0 ||
    collectedDateError !== null ||
    notesError !== null
  ) {
    return { ok: false, itemErrors, collectedDateError, notesError };
  }

  const payload: OperatorRequestCollectionPayload = {
    items,
    collectedDate,
  };
  if (notes.length > 0) payload.notes = notes;
  if (proofImageUploadId !== undefined) {
    payload.proofImageUploadId = proofImageUploadId;
  }
  return { ok: true, payload };
}

/** Maps an item-level `items.<index>.actualGrams` server error back to the item id. */
export function operatorCollectionItemFieldError(
  error: { fields?: Array<{ path: string; message: string }> } | null | undefined,
  items: ReadonlyArray<{ id: string }>,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const field of error?.fields ?? []) {
    const match = /^items\.(\d+)\.(?:actualGrams|itemId)$/.exec(field.path);
    if (!match) continue;
    const index = Number(match[1]);
    const item = items[index];
    if (item && !result[item.id]) result[item.id] = field.message;
  }
  return result;
}

/** Mirrors the server `collection.collectedAt` date-only anchor for display. */
export function operatorCollectedDateLabel(
  collectedAt: string | null | undefined,
): string {
  const date = operatorCollectionDateValue(collectedAt);
  return date ? formatDateOnlyLabel(date) : "—";
}
