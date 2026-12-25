"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  fetchAdminCategory,
  updateAdminCategory,
  type AdminCategory,
  type AdminCategoryCreatePayload,
  type AdminCategoryDeleteResult,
  type AdminCategoryListFilters,
  type AdminCategoryListResponse,
  type AdminCategoryUpdatePayload,
} from "@/lib/admin-categories";
import { queryKeys } from "@/lib/query-keys";

function useAdminCategoriesEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** Server-paginated admin categories list; previous page stays visible while loading. */
export function useAdminCategoriesList(filters: AdminCategoryListFilters) {
  const enabled = useAdminCategoriesEnabled();
  return useQuery<AdminCategoryListResponse>({
    queryKey: queryKeys.adminCategories.list(filters),
    queryFn: ({ signal }) => fetchAdminCategories(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** Fresh category record for the details/edit dialog (rejects malformed ids as 404). */
export function useAdminCategory(id: string | null) {
  const enabled = useAdminCategoriesEnabled();
  return useQuery<AdminCategory>({
    queryKey: queryKeys.adminCategories.detail(id ?? ""),
    queryFn: ({ signal }) => fetchAdminCategory(id ?? "", signal),
    enabled: enabled && id !== null,
    retry: false,
  });
}

export function useCreateAdminCategory() {
  const queryClient = useQueryClient();
  return useMutation<AdminCategory, Error, AdminCategoryCreatePayload>({
    mutationFn: (payload) => createAdminCategory(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(queryKeys.adminCategories.detail(created.id), created);
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories.all() });
    },
  });
}

export function useUpdateAdminCategory() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminCategory,
    Error,
    { id: string; payload: AdminCategoryUpdatePayload }
  >({
    mutationFn: ({ id, payload }) => updateAdminCategory(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.adminCategories.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories.all() });
    },
  });
}

export function useDeleteAdminCategory() {
  const queryClient = useQueryClient();
  return useMutation<AdminCategoryDeleteResult, Error, string>({
    mutationFn: (id) => deleteAdminCategory(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.adminCategories.detail(id) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.adminCategories.all() });
    },
  });
}
