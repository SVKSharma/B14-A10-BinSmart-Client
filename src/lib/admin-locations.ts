import { z } from "zod";
import { apiFetch, apiFetchData } from "@/lib/api";

export const ADMIN_LOCATION_PAGE_LIMIT = 10;
export const ADMIN_LOCATIONS_SEARCH_MAX = 100;

export type LocationKind = "areas" | "centers";

export interface AdminLocation {
  id: string;
  name: string;
  city?: string;
  address?: string;
  description: string;
  active: boolean;
  inUse: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLocationListMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
  counts: { all: number; active: number; inactive: number };
}

export interface AdminLocationListResponse {
  data: AdminLocation[];
  meta: AdminLocationListMeta;
}

export type AdminLocationSortField =
  | "name"
  | "city"
  | "address"
  | "active"
  | "createdAt"
  | "updatedAt";
export type AdminLocationSortOrder = "asc" | "desc";
export type AdminLocationStatusFilter = "all" | "active" | "inactive";

export interface AdminLocationsQueryState {
  page: number;
  q: string;
  status: AdminLocationStatusFilter;
  sortBy: AdminLocationSortField;
  sortOrder: AdminLocationSortOrder;
}

export const DEFAULT_ADMIN_LOCATIONS_QUERY: AdminLocationsQueryState = {
  page: 1,
  q: "",
  status: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
};

export interface LocationKindConfig {
  kind: LocationKind;
  /** Admin API base, e.g. `/api/admin/areas`. */
  apiBase: string;
  /** Client route base, e.g. `/admin/areas`. */
  routeBase: string;
  /** Lowercase singular, e.g. `service area`. */
  singular: string;
  /** Lowercase plural, e.g. `service areas`. */
  plural: string;
  /** Title-case singular, e.g. `Service area`. */
  Singular: string;
  /** Title-case plural, e.g. `Service areas`. */
  Plural: string;
  nameMax: number;
  placeField: "city" | "address";
  placeLabel: string;
  placePlaceholder: string;
  placeDescription: string;
  placeMax: number;
  namePlaceholder: string;
  descriptionPlaceholder: string;
  descriptionMax: number;
  sortFields: readonly AdminLocationSortField[];
  sortOptions: ReadonlyArray<{ value: string; label: string }>;
}

const AREA_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "updatedAt:asc", label: "Least recently updated" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
  { value: "city:asc", label: "City A–Z" },
  { value: "city:desc", label: "City Z–A" },
  { value: "active:desc", label: "Active first" },
  { value: "active:asc", label: "Inactive first" },
] as const;

const CENTER_SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "updatedAt:desc", label: "Recently updated" },
  { value: "updatedAt:asc", label: "Least recently updated" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
  { value: "address:asc", label: "Address A–Z" },
  { value: "address:desc", label: "Address Z–A" },
  { value: "active:desc", label: "Active first" },
  { value: "active:asc", label: "Inactive first" },
] as const;

export const LOCATION_CONFIGS: Record<LocationKind, LocationKindConfig> = {
  areas: {
    kind: "areas",
    apiBase: "/api/admin/areas",
    routeBase: "/admin/areas",
    singular: "service area",
    plural: "service areas",
    Singular: "Service area",
    Plural: "Service areas",
    nameMax: 100,
    placeField: "city",
    placeLabel: "City or district",
    placePlaceholder: "e.g. Dhaka",
    placeDescription: "Customers only see areas served in their city or district.",
    placeMax: 100,
    namePlaceholder: "e.g. Dhanmondi",
    descriptionPlaceholder:
      "Sectors, roads and landmarks covered by this pickup zone.",
    descriptionMax: 1000,
    sortFields: ["name", "city", "active", "createdAt", "updatedAt"],
    sortOptions: AREA_SORT_OPTIONS,
  },
  centers: {
    kind: "centers",
    apiBase: "/api/admin/recycling-centers",
    routeBase: "/admin/recycling-centers",
    singular: "recycling centre",
    plural: "recycling centres",
    Singular: "Recycling centre",
    Plural: "Recycling centres",
    nameMax: 120,
    placeField: "address",
    placeLabel: "Address",
    placePlaceholder: "e.g. Plot 12, Mirpur 10, Dhaka 1216",
    placeDescription: "Operators use this address to reach the facility.",
    placeMax: 300,
    namePlaceholder: "e.g. Mirpur Green Recovery Hub",
    descriptionPlaceholder: "What the facility sorts, processes or stores.",
    descriptionMax: 1000,
    sortFields: ["name", "address", "active", "createdAt", "updatedAt"],
    sortOptions: CENTER_SORT_OPTIONS,
  },
};

export function locationPlace(
  location: AdminLocation,
  config: LocationKindConfig,
): string {
  return location[config.placeField] ?? "";
}

/** Parses `/admin/areas` or `/admin/recycling-centers` URL state. */
export function parseAdminLocationsQuery(
  params: Pick<URLSearchParams, "get">,
  config: LocationKindConfig,
): AdminLocationsQueryState {
  const q = (params.get("q") ?? "").trim().slice(0, ADMIN_LOCATIONS_SEARCH_MAX);
  const rawStatus = params.get("status");
  const status: AdminLocationStatusFilter =
    rawStatus === "active" || rawStatus === "inactive" ? rawStatus : "all";

  const rawSortBy = params.get("sortBy");
  const sortBy: AdminLocationSortField = (
    config.sortFields as readonly string[]
  ).includes(rawSortBy ?? "")
    ? (rawSortBy as AdminLocationSortField)
    : DEFAULT_ADMIN_LOCATIONS_QUERY.sortBy;
  const sortOrder: AdminLocationSortOrder =
    params.get("sortOrder") === "asc" ? "asc" : "desc";

  const rawPage = params.get("page");
  const parsedPage = rawPage !== null && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 10_000
      ? parsedPage
      : 1;

  return { page, q, status, sortBy, sortOrder };
}

/** Canonical query string; defaults are omitted so the default URL stays clean. */
export function buildAdminLocationsQueryString(
  state: AdminLocationsQueryState,
): string {
  const params = new URLSearchParams();
  const q = state.q.trim();
  if (q) params.set("q", q);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sortBy !== DEFAULT_ADMIN_LOCATIONS_QUERY.sortBy) {
    params.set("sortBy", state.sortBy);
  }
  if (state.sortOrder !== DEFAULT_ADMIN_LOCATIONS_QUERY.sortOrder) {
    params.set("sortOrder", state.sortOrder);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function adminLocationsQueryToFilters(
  state: AdminLocationsQueryState,
): {
  page: number;
  limit: number;
  q?: string;
  active?: boolean;
  sortBy: AdminLocationSortField;
  sortOrder: AdminLocationSortOrder;
} {
  return {
    page: state.page,
    limit: ADMIN_LOCATION_PAGE_LIMIT,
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

export function buildAdminLocationsApiQuery(filters: {
  page: number;
  limit?: number;
  q?: string;
  active?: boolean;
  sortBy?: AdminLocationSortField;
  sortOrder?: AdminLocationSortOrder;
}): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("limit", String(filters.limit ?? ADMIN_LOCATION_PAGE_LIMIT));
  const q = filters.q?.trim();
  if (q) params.set("q", q);
  if (filters.active === true) params.set("active", "true");
  if (filters.active === false) params.set("active", "false");
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);
  return `?${params.toString()}`;
}

export async function fetchAdminLocations(
  config: LocationKindConfig,
  filters: Parameters<typeof buildAdminLocationsApiQuery>[0],
  signal?: AbortSignal,
): Promise<AdminLocationListResponse> {
  return apiFetch<AdminLocationListResponse>(
    `${config.apiBase}${buildAdminLocationsApiQuery(filters)}`,
    { signal },
  );
}

export async function fetchAdminLocation(
  config: LocationKindConfig,
  id: string,
  signal?: AbortSignal,
): Promise<AdminLocation> {
  return apiFetchData<AdminLocation>(
    `${config.apiBase}/${encodeURIComponent(id)}`,
    { signal },
  );
}

export async function deleteAdminLocation(
  config: LocationKindConfig,
  id: string,
): Promise<{ id: string; deleted: true }> {
  return apiFetchData<{ id: string; deleted: true }>(
    `${config.apiBase}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export function normalizeLocationText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export interface AdminLocationFormValues {
  name: string;
  place: string;
  description: string;
  active: boolean;
}

export type AdminLocationCreatePayload = {
  name: string;
  description: string;
  active: boolean;
} & ({ city: string } | { address: string });

export type AdminLocationUpdatePayload = Partial<
  { name: string; description: string; active: boolean } & {
    city: string;
    address: string;
  }
>;

/** Form validation mirrors the server for the configured kind. */
export function createLocationFormSchema(config: LocationKindConfig) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, `${config.Singular} name is required.`)
      .max(
        config.nameMax,
        `${config.Singular} name must be ${config.nameMax} characters or fewer.`,
      ),
    place: z
      .string()
      .trim()
      .min(1, `${config.placeLabel} is required.`)
      .max(
        config.placeMax,
        `${config.placeLabel} must be ${config.placeMax} characters or fewer.`,
      ),
    description: z
      .string()
      .trim()
      .min(1, "Description is required.")
      .max(
        config.descriptionMax,
        `Description must be ${config.descriptionMax} characters or fewer.`,
      ),
    active: z.boolean(),
  });
}

export function toLocationFormValues(
  location: AdminLocation | undefined,
  config: LocationKindConfig,
): AdminLocationFormValues {
  if (!location) {
    return { name: "", place: "", description: "", active: true };
  }
  return {
    name: location.name,
    place: locationPlace(location, config),
    description: location.description,
    active: location.active,
  };
}

export function buildLocationCreatePayload(
  config: LocationKindConfig,
  values: AdminLocationFormValues,
): AdminLocationCreatePayload {
  const base = {
    name: normalizeLocationText(values.name),
    description: normalizeLocationText(values.description),
    active: values.active,
  };
  const place = normalizeLocationText(values.place);
  return config.placeField === "city"
    ? { ...base, city: place }
    : { ...base, address: place };
}

/** Sends only fields that changed from the saved record. */
export function buildLocationUpdatePayload(
  config: LocationKindConfig,
  initial: AdminLocation,
  values: AdminLocationFormValues,
): AdminLocationUpdatePayload {
  const payload: AdminLocationUpdatePayload = {};
  const name = normalizeLocationText(values.name);
  if (name !== initial.name) payload.name = name;
  const place = normalizeLocationText(values.place);
  if (place !== locationPlace(initial, config)) {
    if (config.placeField === "city") payload.city = place;
    else payload.address = place;
  }
  const description = normalizeLocationText(values.description);
  if (description !== initial.description) payload.description = description;
  if (values.active !== initial.active) payload.active = values.active;
  return payload;
}

export function locationSortOptionValue(
  sortBy: AdminLocationSortField,
  sortOrder: AdminLocationSortOrder,
): string {
  return `${sortBy}:${sortOrder}`;
}

export function parseLocationSortOptionValue(
  value: string,
  config: LocationKindConfig,
): { sortBy: AdminLocationSortField; sortOrder: AdminLocationSortOrder } | null {
  const [rawSortBy, rawSortOrder] = value.split(":");
  if (
    !(config.sortFields as readonly string[]).includes(rawSortBy ?? "") ||
    (rawSortOrder !== "asc" && rawSortOrder !== "desc")
  ) {
    return null;
  }
  return {
    sortBy: rawSortBy as AdminLocationSortField,
    sortOrder: rawSortOrder,
  };
}
