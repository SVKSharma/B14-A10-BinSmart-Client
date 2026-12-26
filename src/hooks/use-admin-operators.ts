"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  createAdminOperator,
  deleteAdminOperator,
  fetchAdminOperator,
  fetchAdminOperators,
  setAdminOperatorActive,
  adminOperatorsQueryToFilters,
  updateAdminOperator,
  type AdminOperatorCreatePayload,
  type AdminOperatorDetail,
  type AdminOperatorListFilters,
  type AdminOperatorListResponse,
  type AdminOperatorUpdatePayload,
} from "@/lib/admin-operators";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

export function useAdminOperatorsList(filters: AdminOperatorListFilters) {
  const enabled = useEnabled();
  return useQuery<AdminOperatorListResponse>({
    queryKey: queryKeys.adminOperators.list(filters),
    queryFn: ({ signal }) => fetchAdminOperators(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAdminOperatorsListFromQuery(
  query: Parameters<typeof adminOperatorsQueryToFilters>[0],
) {
  return useAdminOperatorsList(adminOperatorsQueryToFilters(query));
}

export function useAdminOperator(id: string | null) {
  const enabled = useEnabled();
  return useQuery<AdminOperatorDetail>({
    queryKey: queryKeys.adminOperators.detail(id ?? ""),
    queryFn: ({ signal }) => fetchAdminOperator(id ?? "", signal),
    enabled: enabled && id !== null,
    retry: false,
  });
}

function invalidateOperators(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.invalidateQueries({ queryKey: queryKeys.adminOperators.all() });
}

export function useCreateAdminOperator() {
  const queryClient = useQueryClient();
  return useMutation<AdminOperatorDetail, Error, AdminOperatorCreatePayload>({
    mutationFn: (payload) => createAdminOperator(payload),
    onSuccess: (created) => {
      queryClient.setQueryData(
        queryKeys.adminOperators.detail(created.id),
        created,
      );
      void invalidateOperators(queryClient);
    },
  });
}

export function useUpdateAdminOperator() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOperatorDetail,
    Error,
    { id: string; payload: AdminOperatorUpdatePayload }
  >({
    mutationFn: ({ id, payload }) => updateAdminOperator(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        queryKeys.adminOperators.detail(updated.id),
        updated,
      );
      void invalidateOperators(queryClient);
    },
  });
}

export function useSetAdminOperatorActive() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOperatorDetail,
    Error,
    { id: string; active: boolean }
  >({
    mutationFn: ({ id, active }) => setAdminOperatorActive(id, active),
    onSuccess: (updated) => {
      queryClient.setQueryData(
        queryKeys.adminOperators.detail(updated.id),
        updated,
      );
      void invalidateOperators(queryClient);
    },
  });
}

export function useDeleteAdminOperator() {
  const queryClient = useQueryClient();
  return useMutation<{ id: string; deleted: true }, Error, string>({
    mutationFn: (id) => deleteAdminOperator(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: queryKeys.adminOperators.detail(id) });
      void invalidateOperators(queryClient);
    },
  });
}
