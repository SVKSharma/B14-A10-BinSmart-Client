/**
 * In-memory access-token manager for the Better Auth JWT plugin (Section 30).
 *
 * The browser never stores the JWT in localStorage/sessionStorage. It asks
 * `GET /api/auth/token` (cookie-authenticated auth route) for a short-lived
 * 15-minute JWT, caches it only in module memory, and refreshes it before
 * expiry or once after a business API returns 401.
 */

const TOKEN_ENDPOINT = "/api/auth/token";
const REFRESH_SKEW_MS = 30_000;

export class AuthTokenError extends Error {
  readonly kind: "network" | "server";

  constructor(kind: "network" | "server", message: string) {
    super(message);
    this.name = "AuthTokenError";
    this.kind = kind;
  }
}

interface CachedToken {
  token: string;
  expiresAt: number;
}

let cached: CachedToken | null = null;
let inflight: Promise<CachedToken | null> | null = null;
let generation = 0;

/** Reads the `exp` claim (seconds) from a JWT payload without verifying it. */
export function readJwtExpiryMs(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const json = atob(padded);
    const payload: unknown = JSON.parse(json);
    if (
      typeof payload === "object" &&
      payload !== null &&
      "exp" in payload &&
      typeof (payload as { exp?: unknown }).exp === "number"
    ) {
      return (payload as { exp: number }).exp * 1000;
    }
  } catch {
    return null;
  }
  return null;
}

async function requestToken(): Promise<CachedToken | null> {
  let response: Response;
  try {
    response = await fetch(TOKEN_ENDPOINT, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new AuthTokenError(
      "network",
      "We couldn't reach the server. Check your connection and try again.",
    );
  }

  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) {
    throw new AuthTokenError(
      "server",
      "We couldn't verify your session. Please try again.",
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new AuthTokenError(
      "server",
      "The server returned an unexpected response. Please try again.",
    );
  }

  const token =
    typeof payload === "object" &&
    payload !== null &&
    typeof (payload as { token?: unknown }).token === "string"
      ? (payload as { token: string }).token
      : null;
  const expiresAt = token ? readJwtExpiryMs(token) : null;
  if (!token || !expiresAt) {
    throw new AuthTokenError(
      "server",
      "The server returned an unexpected response. Please try again.",
    );
  }
  return { token, expiresAt };
}

/**
 * Returns a valid cached access token or fetches a new one using the
 * session cookie. Resolves `null` when there is no signed-in session.
 * `forceRefresh` bypasses the in-memory cache after a 401.
 */
export async function getAuthToken(
  options: { forceRefresh?: boolean } = {},
): Promise<string | null> {
  if (
    !options.forceRefresh &&
    cached &&
    Date.now() < cached.expiresAt - REFRESH_SKEW_MS
  ) {
    return cached.token;
  }
  if (inflight) return (await inflight)?.token ?? null;

  const requestGeneration = generation;
  const promise = requestToken()
    .then((result) => {
      if (requestGeneration === generation) {
        cached = result;
        inflight = null;
      }
      return result;
    })
    .catch((error: unknown) => {
      if (requestGeneration === generation) inflight = null;
      throw error;
    });
  inflight = promise;
  return (await promise)?.token ?? null;
}

/** Clears the in-memory token (sign-out, logout, session revocation). */
export function clearAuthToken(): void {
  generation += 1;
  cached = null;
  inflight = null;
}
