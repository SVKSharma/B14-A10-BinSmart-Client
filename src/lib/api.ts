import {
  AuthTokenError,
  clearAuthToken,
  getAuthToken,
} from "@/lib/auth-token";

export interface ApiErrorField {
  path: string;
  message: string;
}

export const SESSION_INVALID_EVENT = "binsmart:session-invalid";

export interface SessionInvalidDetail {
  code: string;
  status: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields: ApiErrorField[];

  constructor(
    status: number,
    code: string,
    message: string,
    fields: ApiErrorField[] = [],
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }

  /** First field error matching a top-level or nested path segment. */
  fieldError(path: string): string | undefined {
    return this.fields.find(
      (field) => field.path === path || field.path.endsWith(`.${path}`),
    )?.message;
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  /** Plain objects are serialized as JSON; FormData/Blob/string pass through. */
  body?: unknown;
  /** Set false for the session probe so a 401 doesn't re-broadcast itself. */
  notifyOnAuthError?: boolean;
  /** Skip the Bearer token and auth retry (cookie-only endpoints). */
  skipAuth?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseFields(value: unknown): ApiErrorField[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    if (typeof item.path !== "string" || typeof item.message !== "string") return [];
    return [{ path: item.path, message: item.message }];
  });
}

function defaultMessage(status: number): string {
  if (status === 401) return "You need to sign in to continue.";
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find what you were looking for.";
  if (status === 409) return "That change conflicts with the current state.";
  if (status === 422) return "Please check the highlighted fields.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  if (status >= 500) return "The server had a problem. Please try again shortly.";
  return "The request could not be completed.";
}

/**
 * Normalizes both app errors (`{ error: { code, message, fields } }`) and
 * Better Auth errors (`{ code, message }`) into one typed error.
 */
export function toApiError(status: number, payload: unknown): ApiError {
  const root = isRecord(payload) ? payload : null;
  const nested = root && isRecord(root.error) ? root.error : null;
  const body = nested ?? root;

  const code =
    body && typeof body.code === "string" && body.code.trim().length > 0
      ? body.code
      : status === 401
        ? "UNAUTHENTICATED"
        : status === 403
          ? "FORBIDDEN"
          : status === 404
            ? "NOT_FOUND"
            : `HTTP_${status}`;
  const message =
    body && typeof body.message === "string" && body.message.trim().length > 0
      ? body.message
      : defaultMessage(status);
  const fields = body ? parseFields(body.fields) : [];

  return new ApiError(status, code, message, fields);
}

export function dispatchSessionInvalid(detail: SessionInvalidDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<SessionInvalidDetail>(SESSION_INVALID_EVENT, { detail }),
  );
}

function isSessionInvalidStatus(status: number, code: string): boolean {
  return status === 401 || (status === 403 && code === "ACCOUNT_DISABLED");
}

function tokenErrorToApiError(error: AuthTokenError): ApiError {
  return error.kind === "network"
    ? new ApiError(0, "NETWORK_ERROR", error.message)
    : new ApiError(503, "SERVICE_UNAVAILABLE", error.message);
}

/**
 * Fetch wrapper for Bin Smart application APIs (`/api/me*` and business
 * routes). Always same-origin, attaches `Authorization: Bearer <jwt>` from the
 * in-memory token manager (cookie-authenticated auth endpoints stay on the
 * Better Auth client). A 401 with a token refreshes the token once and retries
 * the same request before broadcasting session-invalid.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const {
    body,
    headers,
    notifyOnAuthError = true,
    skipAuth = false,
    ...rest
  } = options;
  const finalHeaders = new Headers(headers);
  if (!finalHeaders.has("Accept")) finalHeaders.set("Accept", "application/json");

  let requestBody: BodyInit | undefined;
  if (body !== undefined) {
    const isPassthrough =
      typeof body === "string" ||
      (typeof FormData !== "undefined" && body instanceof FormData) ||
      (typeof Blob !== "undefined" && body instanceof Blob) ||
      (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) ||
      (typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer);
    if (isPassthrough) {
      requestBody = body as BodyInit;
    } else {
      if (!finalHeaders.has("Content-Type")) {
        finalHeaders.set("Content-Type", "application/json");
      }
      requestBody = JSON.stringify(body);
    }
  }

  let response: Response;
  let tokenRetried = false;
  for (;;) {
    const requestHeaders = new Headers(finalHeaders);
    let usedToken = false;
    if (!skipAuth) {
      let token: string | null;
      try {
        token = await getAuthToken({ forceRefresh: tokenRetried });
      } catch (error) {
        if (error instanceof AuthTokenError) throw tokenErrorToApiError(error);
        throw error;
      }
      if (token) {
        requestHeaders.set("Authorization", `Bearer ${token}`);
        usedToken = true;
      }
    }

    try {
      response = await fetch(path, {
        ...rest,
        headers: requestHeaders,
        body: requestBody,
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      throw new ApiError(
        0,
        "NETWORK_ERROR",
        "We couldn't reach the server. Check your connection and try again.",
      );
    }

    // Expired/rotated token: clear memory, fetch a fresh JWT once and replay.
    // A 401 is rejected before any route handler runs, so the retry is safe.
    if (response.status === 401 && usedToken && !tokenRetried) {
      tokenRetried = true;
      clearAuthToken();
      continue;
    }
    break;
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let payload: unknown = undefined;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new ApiError(
          502,
          "INVALID_RESPONSE",
          "The server returned an unexpected response. Please try again.",
        );
      }
      payload = undefined;
    }
  }

  if (!response.ok) {
    const apiError = toApiError(response.status, payload);
    if (isSessionInvalidStatus(response.status, apiError.code)) {
      clearAuthToken();
      if (notifyOnAuthError) {
        dispatchSessionInvalid({ code: apiError.code, status: response.status });
      }
    }
    throw apiError;
  }

  return payload as T;
}

/** Convenience for `{ data: T }` envelopes. */
export async function apiFetchData<T>(
  path: string,
  options?: ApiFetchOptions,
): Promise<T> {
  const payload = await apiFetch<{ data: T }>(path, options);
  return payload.data;
}

/** Masked-safe message extraction for UI error surfaces. */
export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof ApiError) return error.message || fallback;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
