"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  deleteAdminLocation,
  fetchAdminLocation,
  fetchAdminLocations,
  type AdminLocation,
  type AdminLocationListResponse,
  type AdminLocationsQueryState,
  type AdminLocationCreatePayload,
  type AdminLocationUpdatePayload,
  type LocationKindConfig,
} from "@/lib/admin-locations";
import { apiFetchData } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

function filtersFromQuery(query: AdminLocationsQueryState) {
  return {
    page: query.page,
    q: query.q.trim() || undefined,
    active:
      query.status === "active"
        ? true
        : query.status === "inactive"
          ? false
          : undefined,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  };
}

export function useAdminLocationsList(
  config: LocationKindConfig,
  query: AdminLocationsQueryState,
) {
  const enabled = useEnabled();
  const filters = filtersFromQuery(query);
  return useQuery<AdminLocationListResponse>({
    queryKey: queryKeys.adminLocations.list(config.kind, filters),
    queryFn: ({ signal }) => fetchAdminLocations(config, { ...filters, page: query.page }, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAdminLocation(config: LocationKindConfig, id: string | null) {
  const enabled = useEnabled();
  return useQuery<AdminLocation>({
    queryKey: queryKeys.adminLocations.detail(config.kind, id ?? ""),
    queryFn: ({ signal }) => fetchAdminLocation(config, id ?? "", signal),
    enabled: enabled && id !== null,
    retry: false,
  });
}

export function useCreateAdminLocation(config: LocationKindConfig) {
  const queryClient = useQueryClient();
  return useMutation<AdminLocation, Error, AdminLocationCreatePayload>({
    mutationFn: (payload) =>
      apiFetchData<AdminLocation>(config.apiBase, { method: "POST", body: payload }),
    onSuccess: (created) => {
      queryClient.setQueryData(
        queryKeys.adminLocations.detail(config.kind, created.id),
        created,
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.adminLocations.all(config.kind),
      });
    },
  });
}

export function useUpdateAdminLocation(config: LocationKindConfig) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminLocation,
    Error,
    { id: string; payload: AdminLocationUpdatePayload }
  >({
    mutationFn: ({ id, payload }) =>
      apiFetchData<AdminLocation>(
        `${config.apiBase}/${encodeURIComponent(id)}`,
        { method: "PATCH", body: payload },
      ),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        queryKeys.adminLocations.detail(config.kind, updated.id),
        updated,
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.adminLocations.all(config.kind),
      });
    },
  });
}

export function useDeleteAdminLocation(config: LocationKindConfig) {
  const queryClient = useQueryClient();
  return useMutation<{ id: string; deleted: true }, Error, string>({
    mutationFn: (id) => deleteAdminLocation(config, id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({
        queryKey: queryKeys.adminLocations.detail(config.kind, id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.adminLocations.all(config.kind),
      });
    },
  });
}

