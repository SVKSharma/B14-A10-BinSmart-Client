import {
  BanIcon,
  CircleCheckIcon,
  CircleXIcon,
  ClockIcon,
  CreditCardIcon,
  HourglassIcon,
  ShieldAlertIcon,
  type LucideIcon,
} from "lucide-react";
import { apiFetch, apiFetchData } from "@/lib/api";
import type { StatusTone } from "@/components/ui/status-badge";

/**
 * Client-side contract for customer payment attempts. Amounts, currency,
 * verification and attempt status always come from the server; nothing here
 * trusts redirect query parameters or browser-side gateway fields.
 */

export const PAYMENT_ATTEMPT_STATUSES = [
  "PENDING",
  "SUCCESS",
  "FAILED",
  "CANCELLED",
  "NEEDS_REVIEW",
] as const;

export type PaymentAttemptStatus = (typeof PAYMENT_ATTEMPT_STATUSES)[number];

export const PAYMENT_PROVIDERS = ["sslcommerz", "stripe"] as const;

export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_CURRENCIES = ["BDT"] as const;

export type PaymentCurrency = (typeof PAYMENT_CURRENCIES)[number];

export const PAYMENT_TERMINAL_STATUSES: readonly PaymentAttemptStatus[] = [
  "SUCCESS",
  "FAILED",
  "CANCELLED",
  "NEEDS_REVIEW",
];

export function isPaymentAttemptStatus(
  value: unknown,
): value is PaymentAttemptStatus {
  return (
    typeof value === "string" &&
    (PAYMENT_ATTEMPT_STATUSES as readonly string[]).includes(value)
  );
}

export function isPaymentTerminalStatus(status: string): boolean {
  return (PAYMENT_TERMINAL_STATUSES as readonly string[]).includes(status);
}

export const CUSTOMER_PAYMENT_PAGE_LIMIT = 10;
export const CUSTOMER_PAYMENT_SEARCH_MAX = 100;
export const CUSTOMER_PAYMENT_SORT_FIELDS = [
  "createdAt",
  "amountPoisha",
] as const;

export type CustomerPaymentSortField =
  (typeof CUSTOMER_PAYMENT_SORT_FIELDS)[number];
export type CustomerPaymentSortOrder = "asc" | "desc";
export type CustomerPaymentStatusFilter = PaymentAttemptStatus | "all";

/** Result page checks the server on this cadence while an attempt is PENDING. */
export const PAYMENT_RESULT_POLL_INTERVAL_MS = 3_000;

export interface CustomerPaymentSummary {
  id: string;
  requestId: string;
  requestNumber: string;
  tranId: string;
  amountPoisha: number;
  currency: PaymentCurrency;
  provider: PaymentProvider;
  providerLabel: string;
  method: string | null;
  status: PaymentAttemptStatus;
  failureCode: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerPaymentTimelineEntry {
  type: string;
  at: string;
  message: string | null;
}

export interface CustomerPaymentDetail extends CustomerPaymentSummary {
  reviewReason: string | null;
  timeline: CustomerPaymentTimelineEntry[];
}

/** One-time Pay Now handoff. Only this response ever carries `checkoutUrl`. */
export interface CustomerPaymentCheckout {
  id: string;
  requestId: string;
  requestNumber: string;
  tranId: string;
  amountPoisha: number;
  currency: PaymentCurrency;
  provider: PaymentProvider;
  providerLabel: string;
  status: "PENDING";
  checkoutUrl: string;
  reused: boolean;
  createdAt: string;
}

export interface CustomerPaymentListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CustomerPaymentListResponse {
  data: CustomerPaymentSummary[];
  meta: CustomerPaymentListMeta;
}

export interface CustomerPaymentsQueryState {
  page: number;
  q: string;
  status: CustomerPaymentStatusFilter;
  sortBy: CustomerPaymentSortField;
  sortOrder: CustomerPaymentSortOrder;
}

export const DEFAULT_CUSTOMER_PAYMENTS_QUERY: CustomerPaymentsQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export const CUSTOMER_PAYMENT_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest attempts first" },
  { value: "createdAt:asc", label: "Oldest attempts first" },
  { value: "amountPoisha:desc", label: "Amount: highest first" },
  { value: "amountPoisha:asc", label: "Amount: lowest first" },
] as const;

export function customerPaymentSortOptionValue(
  sortBy: CustomerPaymentSortField,
  sortOrder: CustomerPaymentSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseCustomerPaymentSortOptionValue(
  value: string,
): {
  sortBy: CustomerPaymentSortField;
  sortOrder: CustomerPaymentSortOrder;
} | null {
  const [sortBy, sortOrder] = value.split(":");
  if (
    !(CUSTOMER_PAYMENT_SORT_FIELDS as readonly string[]).includes(sortBy ?? "") ||
    (sortOrder !== "asc" && sortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: sortBy as CustomerPaymentSortField,
    sortOrder,
  };
}

export function isCustomerPaymentSortField(
  value: string,
): value is CustomerPaymentSortField {
  return (CUSTOMER_PAYMENT_SORT_FIELDS as readonly string[]).includes(value);
}

/** Parses `/dashboard/payments` URL state; invalid values fall back safely. */
export function parseCustomerPaymentsQuery(
  params: Pick<URLSearchParams, "get">,
): CustomerPaymentsQueryState {
  const q = (params.get("q") ?? "")
    .trim()
    .slice(0, CUSTOMER_PAYMENT_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: CustomerPaymentStatusFilter = isPaymentAttemptStatus(rawStatus)
    ? rawStatus
    : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: CustomerPaymentSortField = isCustomerPaymentSortField(
    rawSortBy ?? "",
  )
    ? (rawSortBy as CustomerPaymentSortField)
    : DEFAULT_CUSTOMER_PAYMENTS_QUERY.sortBy;
  const sortOrder: CustomerPaymentSortOrder =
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
export function buildCustomerPaymentsQueryString(
  state: CustomerPaymentsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_CUSTOMER_PAYMENTS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_CUSTOMER_PAYMENTS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export interface CustomerPaymentListFilters {
  page: number;
  limit?: number;
  q?: string;
  status?: PaymentAttemptStatus;
  sortBy?: CustomerPaymentSortField;
  sortOrder?: CustomerPaymentSortOrder;
}

export function customerPaymentsQueryToFilters(
  state: CustomerPaymentsQueryState,
): CustomerPaymentListFilters {
  return {
    page: state.page,
    limit: CUSTOMER_PAYMENT_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    status: state.status === "all" ? undefined : state.status,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export function buildCustomerPaymentsApiQuery(
  filters: CustomerPaymentListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? CUSTOMER_PAYMENT_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.status) params.set("status", filters.status);
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

/** Own payment attempts from `GET /api/customer/payments`. */
export async function fetchCustomerPayments(
  filters: CustomerPaymentListFilters,
  signal?: AbortSignal,
): Promise<CustomerPaymentListResponse> {
  return apiFetch<CustomerPaymentListResponse>(
    `/api/customer/payments${buildCustomerPaymentsApiQuery(filters)}`,
    { signal },
  );
}

/** One own attempt from `GET /api/customer/payments/:id` (foreign/unknown → 404). */
export async function fetchCustomerPayment(
  id: string,
  signal?: AbortSignal,
): Promise<CustomerPaymentDetail> {
  return apiFetchData<CustomerPaymentDetail>(
    `/api/customer/payments/${encodeURIComponent(id)}`,
    { signal },
  );
}

/**
 * Starts or resumes the single open checkout for an own payable request.
 * The body is strictly empty: amounts, currency, fee and status are set only
 * by the server from the confirmed final fee.
 */
export async function startCustomerPayment(
  requestId: string,
): Promise<CustomerPaymentCheckout> {
  return apiFetchData<CustomerPaymentCheckout>(
    `/api/customer/requests/${encodeURIComponent(requestId)}/pay`,
    {
      method: "POST",
      body: {},
    },
  );
}

/** Only HTTPS hosted checkout URLs are followed from the browser. */
export function isHttpsCheckoutUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export interface PaymentAttemptStatusMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
  description: string;
}

/** Attempt status metadata (separate from the request's payment status). */
export const PAYMENT_ATTEMPT_STATUS_META: Record<
  PaymentAttemptStatus,
  PaymentAttemptStatusMeta
> = {
  PENDING: {
    label: "Pending",
    tone: "warning",
    icon: HourglassIcon,
    description: "Waiting for server verification from the payment gateway.",
  },
  SUCCESS: {
    label: "Paid",
    tone: "success",
    icon: CircleCheckIcon,
    description: "Verified by the server; the request is marked paid.",
  },
  FAILED: {
    label: "Failed",
    tone: "danger",
    icon: CircleXIcon,
    description: "No payment was verified for this attempt.",
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "neutral",
    icon: BanIcon,
    description: "The checkout was cancelled before payment completed.",
  },
  NEEDS_REVIEW: {
    label: "Needs review",
    tone: "danger",
    icon: ShieldAlertIcon,
    description: "Flagged for manual review and never marked paid automatically.",
  },
};

export function getPaymentAttemptStatusMeta(
  status: string,
): PaymentAttemptStatusMeta {
  return isPaymentAttemptStatus(status)
    ? PAYMENT_ATTEMPT_STATUS_META[status]
    : {
        label: status,
        tone: "neutral",
        icon: ClockIcon,
        description: "Unrecognised payment status.",
      };
}

export interface PaymentTimelineMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

export const PAYMENT_TIMELINE_META: Record<string, PaymentTimelineMeta> = {
  CREATED: {
    label: "Payment attempt created",
    tone: "info",
    icon: ClockIcon,
  },
  CHECKOUT_OPENED: {
    label: "Checkout opened",
    tone: "info",
    icon: CreditCardIcon,
  },
  SUCCESS: {
    label: "Payment verified",
    tone: "success",
    icon: CircleCheckIcon,
  },
  FAILED: {
    label: "Payment failed",
    tone: "danger",
    icon: CircleXIcon,
  },
  CANCELLED: {
    label: "Payment cancelled",
    tone: "neutral",
    icon: BanIcon,
  },
  NEEDS_REVIEW: {
    label: "Flagged for review",
    tone: "warning",
    icon: ShieldAlertIcon,
  },
};

function humanizeCode(value: string): string {
  const text = value.replace(/[_-]+/g, " ").trim();
  if (!text) return "Payment update";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function getPaymentTimelineMeta(type: string): PaymentTimelineMeta {
  return (
    PAYMENT_TIMELINE_META[type] ?? {
      label: humanizeCode(type),
      tone: "neutral",
      icon: ClockIcon,
    }
  );
}

const PAYMENT_FAILURE_MESSAGES: Record<string, string> = {
  PAYMENT_FAILED: "The payment gateway reported that this payment failed.",
  PAYMENT_CANCELLED: "The checkout was cancelled before payment completed.",
  PAYMENT_EXPIRED: "The checkout expired before payment was completed.",
  PAYMENT_UNATTEMPTED: "No payment was attempted in the checkout.",
  VERIFICATION_FAILED: "The gateway response could not be verified.",
  CHECKOUT_CREATE_STALE:
    "Starting the checkout timed out before a gateway link was created.",
  CHECKOUT_CREATE_FAILED: "The secure checkout could not be started.",
  PAYMENT_PROVIDER_ERROR: "The payment gateway could not be reached.",
  PAYMENT_GATEWAY_TIMEOUT: "The payment gateway took too long to respond.",
  PAYMENT_ID_GENERATION_FAILED:
    "A payment attempt could not be created. Please try again.",
};

export function paymentFailureMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return PAYMENT_FAILURE_MESSAGES[code] ?? humanizeCode(code);
}

const PAYMENT_REVIEW_MESSAGES: Record<string, string> = {
  AMOUNT_MISMATCH:
    "The verified payment amount did not match the request's confirmed final fee.",
  CURRENCY_MISMATCH: "The verified currency was not BDT.",
  TRANSACTION_MISMATCH:
    "The verified transaction ID did not match this payment attempt.",
  DUPLICATE_SUCCESS_PAYMENT:
    "Another successful payment already exists for this request.",
  REQUEST_NOT_PAYABLE:
    "The request was no longer awaiting payment when this payment was verified.",
  REQUEST_NOT_FOUND:
    "The linked collection request could not be found for verification.",
};

export function paymentReviewMessage(
  reason: string | null | undefined,
): string | null {
  if (!reason) return null;
  const late = /^LATE_SUCCESS_AFTER_(.+)$/.exec(reason);
  if (late) {
    const previous = (late[1] ?? "").toLowerCase();
    return `The gateway reported success after this attempt was already marked ${previous}.`;
  }
  return PAYMENT_REVIEW_MESSAGES[reason] ?? humanizeCode(reason);
}

const KNOWN_METHOD_LABELS: Record<string, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  upay: "upay",
  visa: "Visa",
  mastercard: "Mastercard",
  master: "Mastercard",
  amex: "American Express",
  city: "City Bank",
  dbbl: "Dutch-Bangla Bank",
  bank: "Bank transfer",
  card: "Card",
  mobile: "Mobile banking",
  internet: "Internet banking",
  wallet: "Wallet",
};

const GENERIC_METHOD_PREFIXES = new Set([
  "card",
  "mobile",
  "internet",
  "bank",
  "wallet",
]);

/** Friendly payment method label from the allowlisted gateway value. */
export function formatPaymentMethod(method: string | null | undefined): string {
  const raw = (method ?? "").trim();
  if (!raw) return "—";
  const parts = raw
    .split("-")
    .map((part) => part.trim())
    .filter(Boolean);
  let candidate = parts[0] ?? raw;
  if (
    parts.length > 1 &&
    GENERIC_METHOD_PREFIXES.has(candidate.toLowerCase())
  ) {
    candidate = parts[1] ?? candidate;
  }
  const words = candidate
    .replace(/[_-]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "—";
  return words
    .map((word) => {
      const key = word.toLowerCase();
      const known = KNOWN_METHOD_LABELS[key];
      if (known) return known;
      if (word.length <= 3) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/** Payment date shown in history: server verification time when confirmed. */
export function paymentEventDate(payment: CustomerPaymentSummary): string {
  return payment.verifiedAt ?? payment.createdAt;
}

export function paymentEventDateLabel(payment: CustomerPaymentSummary): string {
  return payment.verifiedAt ? "Verified" : "Started";
}
