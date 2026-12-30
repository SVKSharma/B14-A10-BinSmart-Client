/**
 * Public catalog response shapes returned by `GET /api/public/categories` and
 * `GET /api/public/areas`. Safe to import from both server and client code.
 */
export interface PublicCategoryImage {
  url: string;
  publicId: string;
}

export interface PublicCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: PublicCategoryImage;
  acceptedExamples: string[];
  pricePerKgPoisha: number;
}

export interface PublicArea {
  id: string;
  name: string;
  city: string;
  description: string;
}

/** Aggregate-only public impact totals from `GET /api/public/impact`. */
export interface PublicImpact {
  collectedGrams: number;
  recycledGrams: number;
  completedPickups: number;
  householdsServed: number;
  activePickupAreas: number;
}

/** Outcome of a request-time public catalog read. Never throws to the page. */
export type PublicResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

export const PUBLIC_CATEGORY_NOUN = "waste categories";
export const PUBLIC_AREA_NOUN = "service areas";

export const PUBLIC_CATEGORY_ERROR =
  "We couldn't load waste categories right now. Please try again in a moment.";
export const PUBLIC_AREA_ERROR =
  "We couldn't load service areas right now. Please try again in a moment.";
export const PUBLIC_IMPACT_ERROR =
  "We couldn't load the live impact figures right now. Please try again in a moment.";
