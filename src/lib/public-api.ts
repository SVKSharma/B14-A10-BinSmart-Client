import { cache } from "react";
import { connection } from "next/server";
import { getApiOrigin } from "@/lib/api-origin";
import {
  PUBLIC_AREA_ERROR,
  PUBLIC_CATEGORY_ERROR,
  PUBLIC_IMPACT_ERROR,
  type PublicArea,
  type PublicCategory,
  type PublicImpact,
  type PublicResult,
} from "@/lib/public-types";

const REQUEST_TIMEOUT_MS = 8_000;
const PUBLIC_FETCH_ATTEMPTS = 2;
const RETRY_DELAY_MS = 350;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status >= 500;
}

/**
 * Request-time GET with a bounded timeout and one quick retry for transient
 * failures. A cold serverless API or a brief network blip should recover
 * inside the same request instead of forcing the visitor to press "Try again".
 */
async function fetchPublicJson(
  origin: string,
  path: string,
): Promise<{ ok: true; payload: unknown } | { ok: false }> {
  for (let attempt = 1; attempt <= PUBLIC_FETCH_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${origin}${path}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      if (response.ok) {
        return { ok: true, payload: await response.json() };
      }

      // Drain/cancel the failed body so the connection can be reused.
      void response.body?.cancel().catch(() => {});
      const retryable = isRetryableStatus(response.status);
      if (!retryable || attempt === PUBLIC_FETCH_ATTEMPTS) {
        return { ok: false };
      }
    } catch {
      if (attempt === PUBLIC_FETCH_ATTEMPTS) return { ok: false };
    }

    await sleep(RETRY_DELAY_MS);
  }

  return { ok: false };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isPublicCategory(value: unknown): value is PublicCategory {
  if (!isRecord(value) || !isRecord(value.image)) return false;
  return (
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.slug) &&
    isNonEmptyString(value.description) &&
    isNonEmptyString(value.image.url) &&
    isNonEmptyString(value.image.publicId) &&
    Array.isArray(value.acceptedExamples) &&
    value.acceptedExamples.length > 0 &&
    value.acceptedExamples.every(isNonEmptyString) &&
    typeof value.pricePerKgPoisha === "number" &&
    Number.isFinite(value.pricePerKgPoisha) &&
    value.pricePerKgPoisha > 0
  );
}

function isPublicArea(value: unknown): value is PublicArea {
  return (
    isRecord(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.city) &&
    isNonEmptyString(value.description)
  );
}

/**
 * Request-time read of a public catalog list. `connection()` opts the calling
 * tree into request rendering, and `cache: "no-store"` keeps data fresh; the
 * caller renders the result inside a Suspense boundary so the rest of the
 * public shell can stay prerendered. Unexpected upstream failures become a
 * typed result instead of bubbling to the route error page.
 */
async function fetchPublicList<T>(
  path: string,
  errorMessage: string,
  isItem: (value: unknown) => value is T,
): Promise<PublicResult<T[]>> {
  await connection();

  const origin = getApiOrigin();
  if (!origin) return { ok: false, message: errorMessage };

  const result = await fetchPublicJson(origin, path);
  if (!result.ok) return { ok: false, message: errorMessage };

  const payload = result.payload;
  if (
    !isRecord(payload) ||
    !Array.isArray(payload.data) ||
    !payload.data.every(isItem)
  ) {
    return { ok: false, message: errorMessage };
  }

  return { ok: true, data: payload.data };
}

export const getPublicCategories = cache(
  (): Promise<PublicResult<PublicCategory[]>> =>
    fetchPublicList(
      "/api/public/categories",
      PUBLIC_CATEGORY_ERROR,
      isPublicCategory,
    ),
);

export const getPublicAreas = cache(
  (): Promise<PublicResult<PublicArea[]>> =>
    fetchPublicList("/api/public/areas", PUBLIC_AREA_ERROR, isPublicArea),
);

function isPublicImpact(value: unknown): value is PublicImpact {
  if (!isRecord(value)) return false;
  return (
    typeof value.collectedGrams === "number" &&
    Number.isFinite(value.collectedGrams) &&
    value.collectedGrams >= 0 &&
    typeof value.recycledGrams === "number" &&
    Number.isFinite(value.recycledGrams) &&
    value.recycledGrams >= 0 &&
    typeof value.completedPickups === "number" &&
    Number.isFinite(value.completedPickups) &&
    value.completedPickups >= 0 &&
    typeof value.householdsServed === "number" &&
    Number.isFinite(value.householdsServed) &&
    value.householdsServed >= 0 &&
    typeof value.activePickupAreas === "number" &&
    Number.isFinite(value.activePickupAreas) &&
    value.activePickupAreas >= 0
  );
}

/**
 * Aggregate public impact totals for the landing counters. The response is an
 * object (not a list), so it gets its own typed read with the same no-store
 * request-time semantics as the catalog lists.
 */
export const getPublicImpact = cache(
  async (): Promise<PublicResult<PublicImpact>> => {
    await connection();

    const origin = getApiOrigin();
    if (!origin) return { ok: false, message: PUBLIC_IMPACT_ERROR };

    const result = await fetchPublicJson(origin, "/api/public/impact");
    if (!result.ok) return { ok: false, message: PUBLIC_IMPACT_ERROR };

    const payload = result.payload;
    if (!isRecord(payload) || !isPublicImpact(payload.data)) {
      return { ok: false, message: PUBLIC_IMPACT_ERROR };
    }

    return { ok: true, data: payload.data };
  },
);
