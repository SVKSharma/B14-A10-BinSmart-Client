"use client";

import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Relative to the app origin: Next rewrites `/api/auth/*` to Express, so the
 * session cookie and OAuth state stay first-party. Never pass an API host that
 * would leak the Express origin into the browser bundle. `jwtClient()` matches
 * the server's Better Auth JWT plugin (`/api/auth/token` + `/api/auth/jwks`);
 * business APIs receive the JWT as `Authorization: Bearer` via `apiFetch`.
 *
 * Registered fields mirror the server's Better Auth `user.additionalFields`
 * so sign-up accepts `phone` and the safe `accountType` selector; role,
 * disabled and password flags stay non-input.
 */
export const authClient = createAuthClient({
  basePath: "/api/auth",
  plugins: [
    jwtClient(),
    inferAdditionalFields({
      user: {
        phone: { type: "string", required: false, input: true },
        accountType: { type: "string", required: false, input: true },
        role: { type: "string", required: false, input: false },
        mustChangePassword: {
          type: "boolean",
          required: false,
          input: false,
        },
      },
    }),
  ],
});

export interface NormalizedAuthError {
  status?: number;
  code?: string;
  message: string;
}

/**
 * Better Auth's fetch client returns `{ data, error }`; on failure the error
 * carries the parsed server body plus status/statusText. Normalize it without
 * surfacing raw internals to the user.
 */
export function normalizeAuthError(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): NormalizedAuthError {
  if (error && typeof error === "object") {
    const candidate = error as Record<string, unknown>;
    const nested =
      candidate.error && typeof candidate.error === "object"
        ? (candidate.error as Record<string, unknown>)
        : candidate;
    const code =
      typeof nested.code === "string" && nested.code.length > 0
        ? nested.code
        : undefined;
    const message =
      typeof nested.message === "string" && nested.message.trim().length > 0
        ? nested.message
        : typeof candidate.message === "string" &&
            candidate.message.trim().length > 0 &&
            candidate.message !== "Error"
          ? candidate.message
          : fallback;
    const status =
      typeof candidate.status === "number" ? candidate.status : undefined;
    return { status, code, message };
  }
  return { message: fallback };
}
