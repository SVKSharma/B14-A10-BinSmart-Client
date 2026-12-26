import { z } from "zod";
import { ApiError, apiFetch, apiFetchData } from "@/lib/api";
import {
  REQUEST_STATUSES,
  type RequestStatus,
} from "@/lib/request-status";

/**
 * Client-side contract for customer pickup requests. Limits and pricing mirror
 * the server (`src/services/customer-requests.ts`, `src/lib/request-pricing.ts`)
 * so forms fail fast, but the server remains the authority for prices, fees,
 * request numbers, status and payment status.
 */

export const REQUEST_MIN_GRAMS = 1;
export const REQUEST_MAX_GRAMS = 10_000_000;
export const REQUEST_MAX_ITEMS = 20;
export const REQUEST_ADDRESS_MIN = 5;
export const REQUEST_ADDRESS_MAX = 300;
export const REQUEST_ITEM_DESCRIPTION_MAX = 1000;
export const REQUEST_INSTRUCTIONS_MAX = 1000;
export const REQUEST_CANCEL_REASON_MAX = 500;
export const CUSTOMER_REQUEST_PAGE_LIMIT = 10;
export const CUSTOMER_REQUEST_SEARCH_MAX = 100;
export const CUSTOMER_REQUEST_SORT_FIELDS = [
  "createdAt",
  "preferredDate",
] as const;

/** Customer cancellation is allowed only before collection starts. */
export const CANCELLABLE_REQUEST_STATUSES: readonly RequestStatus[] = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
];

export function isRequestCancellable(status: string): boolean {
  return (CANCELLABLE_REQUEST_STATUSES as readonly string[]).includes(status);
}

const OBJECT_ID_PATTERN = /^[0-9a-f]{24}$/i;
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const DHAKA_TIME_ZONE = "Asia/Dhaka";

export const PICKUP_TIME_SLOTS = ["MORNING", "AFTERNOON", "EVENING"] as const;

export type PickupTimeSlot = (typeof PICKUP_TIME_SLOTS)[number];

export interface PickupTimeSlotOption {
  value: PickupTimeSlot;
  label: string;
  window: string;
}

export const PICKUP_TIME_SLOT_OPTIONS: readonly PickupTimeSlotOption[] = [
  { value: "MORNING", label: "Morning · 8am–12pm", window: "8:00 am – 12:00 pm" },
  {
    value: "AFTERNOON",
    label: "Afternoon · 12–4pm",
    window: "12:00 pm – 4:00 pm",
  },
  { value: "EVENING", label: "Evening · 4–8pm", window: "4:00 pm – 8:00 pm" },
];

export function isPickupTimeSlot(value: unknown): value is PickupTimeSlot {
  return (
    typeof value === "string" &&
    (PICKUP_TIME_SLOTS as readonly string[]).includes(value)
  );
}

export function pickupTimeSlotLabel(slot: string | null | undefined): string {
  return (
    PICKUP_TIME_SLOT_OPTIONS.find((option) => option.value === slot)?.label ??
    "—"
  );
}

/** `YYYY-MM-DD` for the given instant in Asia/Dhaka. */
export function dhakaDateString(at: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: DHAKA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(at);
  const pick = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";
  return `${pick("year")}-${pick("month")}-${pick("day")}`;
}

/** True only for a real `YYYY-MM-DD` calendar date. */
export function isValidDateOnly(value: string): boolean {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function isDhakaDateTodayOrLater(
  value: string,
  now: Date = new Date(),
): boolean {
  return isValidDateOnly(value) && value >= dhakaDateString(now);
}

/** True when a real `YYYY-MM-DD` date falls on or before today in Dhaka. */
export function isDhakaDateTodayOrEarlier(
  value: string,
  now: Date = new Date(),
): boolean {
  return isValidDateOnly(value) && value <= dhakaDateString(now);
}

/**
 * Parses a kilogram input into integer grams without floating point
 * rounding. Accepts up to 3 decimal places (1 g precision) and enforces the
 * server range 0.001–10,000 kg. Returns null for anything else.
 */
export function parseWeightKgToGrams(value: string): number | null {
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
  if (grams < REQUEST_MIN_GRAMS || grams > REQUEST_MAX_GRAMS) return null;
  return grams;
}

/**
 * Mirrors the server line fee: half-up integer poisha per line from grams and
 * price per kg. Display-only estimate; never sent to the server.
 */
export function estimateLineFeePoisha(
  grams: number,
  pricePerKgPoisha: number,
): number {
  if (
    !Number.isInteger(grams) ||
    !Number.isInteger(pricePerKgPoisha) ||
    grams < 0 ||
    pricePerKgPoisha < 0
  ) {
    throw new RangeError("Invalid pricing input.");
  }
  return Math.floor((grams * pricePerKgPoisha + 500) / 1000);
}

export interface CustomerRequestImage {
  url: string;
  publicId: string;
}

export interface CustomerRequestItemDetail {
  id: string;
  category: {
    id: string;
    name: string;
    slug: string;
    image: CustomerRequestImage;
  };
  unitPricePoishaPerKg: number;
  estimatedGrams: number;
  estimatedLineFeePoisha: number;
  description: string | null;
  wasteImage: CustomerRequestImage | null;
  actualGrams: number | null;
  recyclableGrams: number | null;
  nonRecyclableGrams: number | null;
  processingStatus: "PENDING" | "PROCESSED";
  recyclingCenter: { name: string; address: string } | null;
  processingNotes: string | null;
  processedAt: string | null;
}

export type CustomerRequestPaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED";

/** Operator-confirmed pickup schedule exposed on detail responses. */
export interface CustomerRequestSchedule {
  pickupDate: string;
  timeSlot: PickupTimeSlot;
  scheduledAt: string;
  updatedAt: string;
}

/** Mirrors the server `CustomerRequestDetailDto` returned by create/detail. */
export interface CustomerRequestDetail {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: CustomerRequestPaymentStatus;
  customerSnapshot: { name: string; email: string; phone: string };
  serviceArea: { name: string; city: string };
  pickup: {
    addressLine: string;
    preferredDate: string;
    preferredTimeSlot: PickupTimeSlot;
    instructions: string | null;
  };
  items: CustomerRequestItemDetail[];
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  operator: { name: string; phone: string | null; image: string | null } | null;
  schedule: CustomerRequestSchedule | null;
  collection: {
    proofImage: CustomerRequestImage | null;
    notes: string | null;
    collectedAt: string | null;
  } | null;
  rejectionReason: string | null;
  rejectedAt: string | null;
  cancellation: {
    byRole: string;
    reason: string | null;
    at: string;
  } | null;
  paidAt: string | null;
  completedAt: string | null;
  timeline: Array<{
    type: string;
    at: string;
    byRole: string | null;
    message: string | null;
  }>;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRequestCreateItem {
  categoryId: string;
  estimatedGrams: number;
  description?: string;
  wasteImageUploadId?: string;
}

/** Strict create payload accepted by `POST /api/customer/requests`. */
export interface CustomerRequestCreatePayload {
  items: CustomerRequestCreateItem[];
  serviceAreaId: string;
  addressLine: string;
  preferredDate: string;
  preferredTimeSlot: PickupTimeSlot;
  instructions?: string;
}

export async function createCustomerRequest(
  payload: CustomerRequestCreatePayload,
): Promise<CustomerRequestDetail> {
  return apiFetchData<CustomerRequestDetail>("/api/customer/requests", {
    method: "POST",
    body: payload,
  });
}

/** Mirrors the server `CustomerRequestSummaryDto` returned by the own list. */
export interface CustomerRequestSummary {
  id: string;
  requestNumber: string;
  status: RequestStatus;
  paymentStatus: CustomerRequestPaymentStatus;
  estimatedFeePoisha: number;
  finalFeePoisha: number | null;
  itemCount: number;
  totalEstimatedGrams: number;
  preferredDate: string;
  preferredTimeSlot: PickupTimeSlot;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRequestListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CustomerRequestListResponse {
  data: CustomerRequestSummary[];
  meta: CustomerRequestListMeta;
}

export type CustomerRequestSortField =
  (typeof CUSTOMER_REQUEST_SORT_FIELDS)[number];
export type CustomerRequestSortOrder = "asc" | "desc";
export type CustomerRequestStatusFilter = RequestStatus | "all";

export interface CustomerRequestsQueryState {
  page: number;
  q: string;
  status: CustomerRequestStatusFilter;
  sortBy: CustomerRequestSortField;
  sortOrder: CustomerRequestSortOrder;
}

export const DEFAULT_CUSTOMER_REQUESTS_QUERY: CustomerRequestsQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const CUSTOMER_REQUEST_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest requests first" },
  { value: "createdAt:asc", label: "Oldest requests first" },
  { value: "preferredDate:asc", label: "Pickup date: soonest" },
  { value: "preferredDate:desc", label: "Pickup date: latest" },
] as const;

export function customerRequestSortOptionValue(
  sortBy: CustomerRequestSortField,
  sortOrder: CustomerRequestSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseCustomerRequestSortOptionValue(
  value: string,
): { sortBy: CustomerRequestSortField; sortOrder: CustomerRequestSortOrder } | null {
  const [sortBy, sortOrder] = value.split(":");
  if (
    !(CUSTOMER_REQUEST_SORT_FIELDS as readonly string[]).includes(sortBy ?? "") ||
    (sortOrder !== "asc" && sortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: sortBy as CustomerRequestSortField,
    sortOrder,
  };
}

export function isCustomerRequestSortField(
  value: string,
): value is CustomerRequestSortField {
  return (CUSTOMER_REQUEST_SORT_FIELDS as readonly string[]).includes(value);
}

/** Parses `/dashboard/requests` URL state; invalid values fall back to defaults. */
export function parseCustomerRequestsQuery(
  params: Pick<URLSearchParams, "get">,
): CustomerRequestsQueryState {
  const q = (params.get("q") ?? "")
    .trim()
    .slice(0, CUSTOMER_REQUEST_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: CustomerRequestStatusFilter = (
    REQUEST_STATUSES as readonly string[]
  ).includes(rawStatus ?? "")
    ? (rawStatus as RequestStatus)
    : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: CustomerRequestSortField = isCustomerRequestSortField(
    rawSortBy ?? "",
  )
    ? (rawSortBy as CustomerRequestSortField)
    : DEFAULT_CUSTOMER_REQUESTS_QUERY.sortBy;
  const sortOrder: CustomerRequestSortOrder =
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
export function buildCustomerRequestsQueryString(
  state: CustomerRequestsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_CUSTOMER_REQUESTS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_CUSTOMER_REQUESTS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface CustomerRequestListFilters {
  page: number;
  limit?: number;
  q?: string;
  status?: RequestStatus;
  sortBy?: CustomerRequestSortField;
  sortOrder?: CustomerRequestSortOrder;
}

export function customerRequestsQueryToFilters(
  state: CustomerRequestsQueryState,
): CustomerRequestListFilters {
  return {
    page: state.page,
    limit: CUSTOMER_REQUEST_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    status: state.status === "all" ? undefined : state.status,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildCustomerRequestsApiQuery(
  filters: CustomerRequestListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? CUSTOMER_REQUEST_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.status) params.set("status", filters.status);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

/** Own requests list from `GET /api/customer/requests`. */
export async function fetchCustomerRequests(
  filters: CustomerRequestListFilters,
  signal?: AbortSignal,
): Promise<CustomerRequestListResponse> {
  return apiFetch<CustomerRequestListResponse>(
    `/api/customer/requests${buildCustomerRequestsApiQuery(filters)}`,
    { signal },
  );
}

/** One own request from `GET /api/customer/requests/:id` (foreign → 404). */
export async function fetchCustomerRequest(
  id: string,
  signal?: AbortSignal,
): Promise<CustomerRequestDetail> {
  return apiFetchData<CustomerRequestDetail>(
    `/api/customer/requests/${encodeURIComponent(id)}`,
    { signal },
  );
}

/** Cancels an own request while cancellable. Body is strictly `{ reason }`. */
export async function cancelCustomerRequest(
  id: string,
  reason: string,
): Promise<CustomerRequestDetail> {
  return apiFetchData<CustomerRequestDetail>(
    `/api/customer/requests/${encodeURIComponent(id)}/cancel`,
    {
      method: "POST",
      body: { reason },
    },
  );
}

export const customerRequestCancelFormSchema = z.object({
  reason: z
    .string({ error: "Cancellation reason is required." })
    .trim()
    .min(1, "Tell us why you're cancelling this request.")
    .max(
      REQUEST_CANCEL_REASON_MAX,
      `Cancellation reason must be ${REQUEST_CANCEL_REASON_MAX} characters or fewer.`,
    ),
});

export type CustomerRequestCancelFormValues = z.infer<
  typeof customerRequestCancelFormSchema
>;

export function createEmptyCancelFormValues(): CustomerRequestCancelFormValues {
  return { reason: "" };
}

const selectionSchema = z
  .array(z.string(), { error: "Select at least one waste category." })
  .min(1, "Select at least one waste category.")
  .max(
    REQUEST_MAX_ITEMS,
    `A request can include at most ${REQUEST_MAX_ITEMS} categories.`,
  );

const quantityEntrySchema = z.object({
  weightKg: z
    .string({ error: "Enter an estimated weight." })
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({
          code: "custom",
          message: "Enter an estimated weight.",
        });
        return;
      }
      if (parseWeightKgToGrams(value) === null) {
        ctx.addIssue({
          code: "custom",
          message: "Enter 0.001–10,000 kg in numerals with up to 3 decimals.",
        });
      }
    }),
  description: z
    .string({ error: "Description must be text." })
    .trim()
    .max(
      REQUEST_ITEM_DESCRIPTION_MAX,
      `Description must be ${REQUEST_ITEM_DESCRIPTION_MAX} characters or fewer.`,
    ),
});

const quantitiesRecordSchema = z.record(z.string(), quantityEntrySchema);

function refineSelectedQuantities(
  value: {
    selectedCategoryIds: string[];
    quantities: Record<string, { weightKg: string; description: string }>;
  },
  ctx: z.RefinementCtx,
): void {
  const seen = new Set<string>();
  value.selectedCategoryIds.forEach((categoryId, index) => {
    if (seen.has(categoryId)) {
      ctx.addIssue({
        code: "custom",
        path: ["selectedCategoryIds", index],
        message: "Each category can only be selected once.",
      });
    }
    seen.add(categoryId);
    if (!value.quantities[categoryId]) {
      ctx.addIssue({
        code: "custom",
        path: ["quantities", categoryId, "weightKg"],
        message: "Enter an estimated weight.",
      });
    }
  });
}

const pickupDetailFields = {
  serviceAreaId: z
    .string({ error: "Choose an active service area." })
    .regex(OBJECT_ID_PATTERN, "Choose an active service area."),
  addressLine: z
    .string({ error: "Pickup address is required." })
    .trim()
    .min(
      REQUEST_ADDRESS_MIN,
      `Pickup address must be at least ${REQUEST_ADDRESS_MIN} characters.`,
    )
    .max(
      REQUEST_ADDRESS_MAX,
      `Pickup address must be ${REQUEST_ADDRESS_MAX} characters or fewer.`,
    ),
  preferredDate: z
    .string({ error: "Choose a pickup date." })
    .trim()
    .superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: "custom", message: "Choose a pickup date." });
        return;
      }
      if (!DATE_ONLY_PATTERN.test(value) || !isValidDateOnly(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Enter a valid pickup date.",
        });
        return;
      }
      if (!isDhakaDateTodayOrLater(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Preferred date must be today or later (Asia/Dhaka).",
        });
      }
    }),
  preferredTimeSlot: z
    .string({ error: "Choose a preferred time slot." })
    .refine((value) => isPickupTimeSlot(value), "Choose a preferred time slot."),
  instructions: z
    .string({ error: "Instructions must be text." })
    .trim()
    .max(
      REQUEST_INSTRUCTIONS_MAX,
      `Instructions must be ${REQUEST_INSTRUCTIONS_MAX} characters or fewer.`,
    ),
};

/** Step 1 validation: at least one and at most 20 categories. */
export const pickupCategoriesStepSchema = z.object({
  selectedCategoryIds: selectionSchema,
});

/** Step 2 validation: every selected category needs a valid weight. */
export const pickupQuantitiesStepSchema = z
  .object({
    selectedCategoryIds: selectionSchema,
    quantities: quantitiesRecordSchema,
  })
  .superRefine(refineSelectedQuantities);

/** Step 3 validation: active area, address, real Dhaka date, slot, instructions. */
export const pickupDetailsStepSchema = z.object(pickupDetailFields);

/** Full wizard schema used as the final RHF resolver check. */
export const pickupWizardFormSchema = z
  .object({
    selectedCategoryIds: selectionSchema,
    quantities: quantitiesRecordSchema,
    ...pickupDetailFields,
  })
  .superRefine(refineSelectedQuantities);

/**
 * Form value shape kept as plain strings while the user is typing; Zod
 * schemas narrow and validate them step by step before submission.
 */
export interface PickupQuantityFormValues {
  weightKg: string;
  description: string;
}

export interface PickupWizardFormValues {
  selectedCategoryIds: string[];
  quantities: Record<string, PickupQuantityFormValues>;
  serviceAreaId: string;
  addressLine: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions: string;
}

export function createEmptyQuantityEntry(): PickupQuantityFormValues {
  return { weightKg: "", description: "" };
}

export function createEmptyPickupWizardValues(): PickupWizardFormValues {
  return {
    selectedCategoryIds: [],
    quantities: {},
    serviceAreaId: "",
    addressLine: "",
    preferredDate: "",
    preferredTimeSlot: "",
    instructions: "",
  };
}

/** Builds the strict server payload from validated form values and uploads. */
export function buildCustomerRequestCreatePayload(
  values: PickupWizardFormValues,
  wasteImageUploadIds: Record<string, string | null | undefined> = {},
): CustomerRequestCreatePayload {
  if (!isPickupTimeSlot(values.preferredTimeSlot)) {
    throw new Error("Choose a preferred time slot.");
  }
  const items: CustomerRequestCreateItem[] = values.selectedCategoryIds.map(
    (categoryId) => {
      const quantity = values.quantities[categoryId];
      const estimatedGrams = parseWeightKgToGrams(quantity?.weightKg ?? "");
      if (estimatedGrams === null) {
        throw new Error("Enter a valid estimated weight.");
      }
      const description = (quantity?.description ?? "").trim();
      const wasteImageUploadId =
        wasteImageUploadIds[categoryId]?.trim() || undefined;
      return {
        categoryId,
        estimatedGrams,
        ...(description ? { description } : {}),
        ...(wasteImageUploadId ? { wasteImageUploadId } : {}),
      };
    },
  );
  const addressLine = values.addressLine.trim();
  const preferredDate = values.preferredDate.trim();
  const instructions = values.instructions.trim();
  return {
    items,
    serviceAreaId: values.serviceAreaId,
    addressLine,
    preferredDate,
    preferredTimeSlot: values.preferredTimeSlot,
    ...(instructions ? { instructions } : {}),
  };
}

export interface CustomerRequestFieldError {
  path: string;
  message: string;
}

export interface CustomerRequestUploadError {
  categoryId: string;
  message: string;
}

export interface CustomerRequestErrorMapping {
  /** Lowest step that needs attention; 4 keeps the user on Review. */
  step: 1 | 2 | 3 | 4;
  selectionMessage: string | null;
  fieldErrors: CustomerRequestFieldError[];
  uploadErrors: CustomerRequestUploadError[];
  formMessage: string | null;
}

const ITEM_PATH_PATTERN = /^items\.(\d+)\.([A-Za-z]+)$/;

/**
 * Maps `POST /api/customer/requests` errors (422 field paths, 404/409 upload
 * conflicts, 403 incomplete profile, generic errors) back to wizard steps.
 */
export function mapCustomerRequestCreateError(
  error: ApiError,
  orderedCategoryIds: string[],
): CustomerRequestErrorMapping {
  const fieldErrors: CustomerRequestFieldError[] = [];
  const uploadErrors: CustomerRequestUploadError[] = [];
  let selectionMessage: string | null = null;
  let formMessage: string | null = null;
  let targetStep: 1 | 2 | 3 | 4 = 4;

  function jumpTo(step: 1 | 2 | 3): void {
    if (step < targetStep) targetStep = step;
  }

  for (const field of error.fields) {
    const itemMatch = ITEM_PATH_PATTERN.exec(field.path);
    if (itemMatch) {
      const index = Number(itemMatch[1]);
      const property = itemMatch[2];
      const categoryId = orderedCategoryIds[index];
      if (!categoryId) {
        formMessage ??= field.message;
        continue;
      }
      if (property === "estimatedGrams") {
        fieldErrors.push({
          path: `quantities.${categoryId}.weightKg`,
          message: field.message,
        });
        jumpTo(2);
        continue;
      }
      if (property === "description") {
        fieldErrors.push({
          path: `quantities.${categoryId}.description`,
          message: field.message,
        });
        jumpTo(2);
        continue;
      }
      if (property === "wasteImageUploadId") {
        uploadErrors.push({ categoryId, message: field.message });
        jumpTo(2);
        continue;
      }
      if (property === "categoryId") {
        selectionMessage ??= field.message;
        jumpTo(1);
        continue;
      }
      formMessage ??= field.message;
      continue;
    }

    if (field.path === "items") {
      selectionMessage ??= field.message;
      jumpTo(1);
      continue;
    }

    if (
      field.path === "serviceAreaId" ||
      field.path === "addressLine" ||
      field.path === "preferredDate" ||
      field.path === "preferredTimeSlot" ||
      field.path === "instructions"
    ) {
      fieldErrors.push({ path: field.path, message: field.message });
      jumpTo(3);
      continue;
    }

    formMessage ??= field.message;
  }

  const isUploadConflict =
    error.code === "UPLOAD_NOT_FOUND" ||
    error.code === "UPLOAD_ALREADY_ATTACHED";

  if (isUploadConflict) {
    jumpTo(2);
  }

  const hasMappedIssue =
    fieldErrors.length > 0 ||
    uploadErrors.length > 0 ||
    selectionMessage !== null ||
    formMessage !== null;

  if (!hasMappedIssue) {
    formMessage = error.message;
  }

  return {
    step: targetStep,
    selectionMessage,
    fieldErrors,
    uploadErrors,
    formMessage,
  };
}
