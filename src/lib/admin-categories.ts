import { z } from "zod";
import { apiFetch, apiFetchData } from "@/lib/api";

export const ADMIN_CATEGORY_PAGE_LIMIT = 10;
export const ADMIN_CATEGORY_NAME_MAX = 80;
export const ADMIN_CATEGORY_DESCRIPTION_MAX = 1000;
export const ADMIN_CATEGORY_EXAMPLES_MIN = 1;
export const ADMIN_CATEGORY_EXAMPLES_MAX = 8;
export const ADMIN_CATEGORY_EXAMPLE_MAX = 120;

export const ADMIN_CATEGORY_PRICE_MESSAGE =
  "Enter a price from ৳0.01 to ৳100,000.00 with up to 2 decimals.";
const PRICE_INPUT_PATTERN = /^(\d{1,6})(?:\.(\d{1,2}))?$/;
const CATEGORY_PRICE_MAX_POISHA = 10_000_000;

export interface AdminCategoryImage {
  url: string;
  publicId: string;
}

/** Mirrors the server `AdminCategoryDto` returned by `/api/admin/categories*`. */
export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: AdminCategoryImage;
  acceptedExamples: string[];
  pricePerKgPoisha: number;
  /** Canonical BDT string with two decimals, e.g. "25.00". */
  pricePerKg: string;
  active: boolean;
  /** True when any collection request item references this category. */
  inUse: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategoryListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  counts: {
    all: number;
    active: number;
    inactive: number;
  };
}

export interface AdminCategoryListResponse {
  data: AdminCategory[];
  meta: AdminCategoryListMeta;
}

export interface AdminCategoryCreatePayload {
  name: string;
  description: string;
  imageUploadId: string;
  acceptedExamples: string[];
  pricePerKg: string;
  active: boolean;
}

export interface AdminCategoryUpdatePayload {
  name?: string;
  description?: string;
  imageUploadId?: string;
  acceptedExamples?: string[];
  pricePerKg?: string;
  active?: boolean;
}

export interface AdminCategoryDeleteResult {
  id: string;
  deleted: true;
}

export const ADMIN_CATEGORY_SORT_FIELDS = [
  "name",
  "pricePerKgPoisha",
  "active",
  "createdAt",
  "updatedAt",
] as const;

export type AdminCategorySortField = (typeof ADMIN_CATEGORY_SORT_FIELDS)[number];
export type AdminCategorySortOrder = "asc" | "desc";
export type AdminCategoryStatusFilter = "all" | "active" | "inactive";

export interface AdminCategoriesQueryState {
  page: number;
  q: string;
  status: AdminCategoryStatusFilter;
  sortBy: AdminCategorySortField;
  sortOrder: AdminCategorySortOrder;
}

export const DEFAULT_ADMIN_CATEGORIES_QUERY: AdminCategoriesQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export interface AdminCategoryListFilters {
  page: number;
  limit?: number;
  q?: string;
  active?: boolean;
  sortBy?: AdminCategorySortField;
  sortOrder?: AdminCategorySortOrder;
}

/** Parses `/admin/categories` URL state; invalid values fall back to defaults. */
export function parseAdminCategoriesQuery(
  params: Pick<URLSearchParams, "get">,
): AdminCategoriesQueryState {
  const rawQ = params.get("q");
  const q = (rawQ ?? "").trim().slice(0, 100);

  const rawStatus = params.get("status");
  const status: AdminCategoryStatusFilter =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: AdminCategorySortField = (
    ADMIN_CATEGORY_SORT_FIELDS as readonly string[]
  ).includes(rawSortBy ?? "")
    ? (rawSortBy as AdminCategorySortField)
    : DEFAULT_ADMIN_CATEGORIES_QUERY.sortBy;

  const sortOrder: AdminCategorySortOrder =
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

/**
 * Canonical `/admin/categories` query string. Defaults are omitted so the
 * default list URL stays `/admin/categories`.
 */
export function buildAdminCategoriesQueryString(
  state: AdminCategoriesQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_ADMIN_CATEGORIES_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_ADMIN_CATEGORIES_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Serializes list filters to the query accepted by `GET /api/admin/categories`. */
export function buildAdminCategoriesApiQuery(
  filters: AdminCategoryListFilters,
): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? ADMIN_CATEGORY_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.active === true) params.set("active", "true");
  if (filters.active === false) params.set("active", "false");
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

export function adminCategoriesQueryToFilters(
  state: AdminCategoriesQueryState,
): AdminCategoryListFilters {
  return {
    page: state.page,
    limit: ADMIN_CATEGORY_PAGE_LIMIT,
    q: state.q.trim() || undefined,
    active:
      state.status === "active"
        ? true
        : state.status === "inactive"
          ? false
          : undefined,
    sortBy: state.sortBy,
    sortOrder: state.sortOrder,
  };
}

export async function fetchAdminCategories(
  filters: AdminCategoryListFilters,
  signal?: AbortSignal,
): Promise<AdminCategoryListResponse> {
  return apiFetch<AdminCategoryListResponse>(
    `/api/admin/categories${buildAdminCategoriesApiQuery(filters)}`,
    { signal },
  );
}

export async function fetchAdminCategory(
  id: string,
  signal?: AbortSignal,
): Promise<AdminCategory> {
  return apiFetchData<AdminCategory>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { signal },
  );
}

export async function createAdminCategory(
  payload: AdminCategoryCreatePayload,
): Promise<AdminCategory> {
  return apiFetchData<AdminCategory>("/api/admin/categories", {
    method: "POST",
    body: payload,
  });
}

export async function updateAdminCategory(
  id: string,
  payload: AdminCategoryUpdatePayload,
): Promise<AdminCategory> {
  return apiFetchData<AdminCategory>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: "PATCH", body: payload },
  );
}

export async function deleteAdminCategory(
  id: string,
): Promise<AdminCategoryDeleteResult> {
  return apiFetchData<AdminCategoryDeleteResult>(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

/** Case- and whitespace-normalizes free text before validation/submission. */
export function normalizeCategoryText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

/**
 * Parses a BDT price per kg string into integer poisha without floating-point
 * rounding. Mirrors the server's exact parser. Returns null when invalid.
 */
export function parsePricePerKgToPoisha(value: string | number): number | null {
  const raw = typeof value === "number" ? String(value).trim() : value.trim();
  const match = PRICE_INPUT_PATTERN.exec(raw);
  if (!match) return null;
  const whole = Number(match[1]);
  const fraction = (match[2] ?? "").padEnd(2, "0");
  const poisha = whole * 100 + Number(fraction);
  if (
    !Number.isSafeInteger(poisha) ||
    poisha < 1 ||
    poisha > CATEGORY_PRICE_MAX_POISHA
  ) {
    return null;
  }
  return poisha;
}

const exampleValueSchema = z
  .string()
  .trim()
  .min(1, "Accepted example cannot be empty.")
  .max(
    ADMIN_CATEGORY_EXAMPLE_MAX,
    `Each accepted example must be ${ADMIN_CATEGORY_EXAMPLE_MAX} characters or fewer.`,
  );

/**
 * Client-side category form validation mirroring the server: trimmed bounds,
 * BDT price rules, and 1–8 unique accepted examples. Image presence is checked
 * at submit time because the upload is not a text field.
 */
export const adminCategoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Category name is required.")
    .max(
      ADMIN_CATEGORY_NAME_MAX,
      `Category name must be ${ADMIN_CATEGORY_NAME_MAX} characters or fewer.`,
    ),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(
      ADMIN_CATEGORY_DESCRIPTION_MAX,
      `Description must be ${ADMIN_CATEGORY_DESCRIPTION_MAX} characters or fewer.`,
    ),
  pricePerKg: z
    .string()
    .trim()
    .min(1, "Price per kg is required.")
    .refine(
      (value) => parsePricePerKgToPoisha(value) !== null,
      ADMIN_CATEGORY_PRICE_MESSAGE,
    ),
  acceptedExamples: z
    .array(z.object({ value: exampleValueSchema }))
    .min(
      ADMIN_CATEGORY_EXAMPLES_MIN,
      "Add at least one accepted waste example.",
    )
    .max(
      ADMIN_CATEGORY_EXAMPLES_MAX,
      `Add no more than ${ADMIN_CATEGORY_EXAMPLES_MAX} accepted examples.`,
    )
    .superRefine((examples, ctx) => {
      const seen = new Set<string>();
      examples.forEach((example, index) => {
        const key = example.value.trim().toLowerCase();
        if (!key) return;
        if (seen.has(key)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "value"],
            message: "This accepted example is already listed.",
          });
        }
        seen.add(key);
      });
    }),
  active: z.boolean(),
});

export type AdminCategoryFormValues = z.infer<typeof adminCategoryFormSchema>;

export function toCategoryFormValues(
  category?: AdminCategory,
): AdminCategoryFormValues {
  if (!category) {
    return {
      name: "",
      description: "",
      pricePerKg: "",
      acceptedExamples: [{ value: "" }],
      active: true,
    };
  }
  return {
    name: category.name,
    description: category.description,
    pricePerKg: category.pricePerKg,
    acceptedExamples:
      category.acceptedExamples.length > 0
        ? category.acceptedExamples.map((value) => ({ value }))
        : [{ value: "" }],
    active: category.active,
  };
}

export function buildCategoryCreatePayload(
  values: AdminCategoryFormValues,
  imageUploadId: string,
): AdminCategoryCreatePayload {
  return {
    name: normalizeCategoryText(values.name),
    description: normalizeCategoryText(values.description),
    imageUploadId,
    acceptedExamples: values.acceptedExamples.map((example) =>
      normalizeCategoryText(example.value),
    ),
    pricePerKg: values.pricePerKg.trim(),
    active: values.active,
  };
}

/**
 * Sends only fields that differ from the saved category (plus the new image
 * upload when one was chosen). Renames never change the slug.
 */
export function buildCategoryUpdatePayload(
  initial: AdminCategory,
  values: AdminCategoryFormValues,
  imageUploadId: string | null,
): AdminCategoryUpdatePayload {
  const payload: AdminCategoryUpdatePayload = {};

  const name = normalizeCategoryText(values.name);
  if (name !== initial.name) payload.name = name;

  const description = normalizeCategoryText(values.description);
  if (description !== initial.description) payload.description = description;

  const poisha = parsePricePerKgToPoisha(values.pricePerKg);
  if (poisha !== null && poisha !== initial.pricePerKgPoisha) {
    payload.pricePerKg = values.pricePerKg.trim();
  }

  const examples = values.acceptedExamples.map((example) =>
    normalizeCategoryText(example.value),
  );
  if (
    examples.length !== initial.acceptedExamples.length ||
    examples.some((example, index) => example !== initial.acceptedExamples[index])
  ) {
    payload.acceptedExamples = examples;
  }

  if (values.active !== initial.active) payload.active = values.active;
  if (imageUploadId) payload.imageUploadId = imageUploadId;

  return payload;
}

export interface AdminCategorySortOption {
  value: string;
  label: string;
}

/** Sort presets shared by the toolbar Select (works on every viewport). */
export const ADMIN_CATEGORY_SORT_OPTIONS: AdminCategorySortOption[] = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "updatedAt:asc", label: "Least recently updated" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
  { value: "pricePerKgPoisha:desc", label: "Price: high to low" },
  { value: "pricePerKgPoisha:asc", label: "Price: low to high" },
  { value: "active:desc", label: "Active first" },
  { value: "active:asc", label: "Inactive first" },
];

export function sortOptionValue(
  sortBy: AdminCategorySortField,
  sortOrder: AdminCategorySortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseSortOptionValue(
  value: string,
): { sortBy: AdminCategorySortField; sortOrder: AdminCategorySortOrder } | null {
  const [rawSortBy, rawSortOrder] = value.split(":");
  if (
    !(ADMIN_CATEGORY_SORT_FIELDS as readonly string[]).includes(rawSortBy ?? "") ||
    (rawSortOrder !== "asc" && rawSortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: rawSortBy as AdminCategorySortField,
    sortOrder: rawSortOrder,
  };
}
