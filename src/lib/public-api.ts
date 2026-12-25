import { cache } from "react";
import { connection } from "next/server";
import {
  PUBLIC_AREA_ERROR,
  PUBLIC_CATEGORY_ERROR,
  type PublicArea,
  type PublicCategory,
  type PublicResult,
} from "@/lib/public-types";

const REQUEST_TIMEOUT_MS = 5_000;

function getApiOrigin(): string | null {
  const raw = process.env.API_URL;
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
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

  try {
    const response = await fetch(`${origin}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return { ok: false, message: errorMessage };

    const payload: unknown = await response.json();
    if (
      !isRecord(payload) ||
      !Array.isArray(payload.data) ||
      !payload.data.every(isItem)
    ) {
      return { ok: false, message: errorMessage };
    }

    return { ok: true, data: payload.data };
  } catch {
    return { ok: false, message: errorMessage };
  }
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
