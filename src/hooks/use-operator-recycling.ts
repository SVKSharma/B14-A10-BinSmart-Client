"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api";
import type { OperatorRequestDetail } from "@/lib/operator-requests";
import {
  completeOperatorRequest,
  fetchOperatorRecyclingCenters,
  fetchOperatorRecyclingDetail,
  fetchOperatorRecyclingList,
  saveOperatorItemRecycling,
  type OperatorRecyclingCenter,
  type OperatorRecyclingItemPayload,
  type OperatorRecyclingListFilters,
  type OperatorRecyclingListResponse,
} from "@/lib/recycling";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

function invalidateRecyclingViews(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.operatorRecycling.all(),
  });
  void queryClient.invalidateQueries({
    queryKey: queryKeys.operatorRequests.all(),
  });
  // The same request is visible to the customer and admin, and recycling
  // writes add timeline entries + customer notifications.
  void queryClient.invalidateQueries({
    queryKey: queryKeys.customerRequests.all(),
  });
  void queryClient.invalidateQueries({ queryKey: queryKeys.adminRequests.all() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
}

function refreshOnConflict(
  queryClient: ReturnType<typeof useQueryClient>,
  error: Error,
) {
  if (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  ) {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorRecycling.all(),
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorRequests.all(),
    });
  }
}

/** Own paid/completed requests with recycling progress; keeps rows while paging. */
export function useOperatorRecyclingList(filters: OperatorRecyclingListFilters) {
  const enabled = useEnabled();
  return useQuery<OperatorRecyclingListResponse>({
    queryKey: queryKeys.operatorRecycling.list(filters),
    queryFn: ({ signal }) => fetchOperatorRecyclingList(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** Recycling workspace detail for one own request; 404/409 are final. */
export function useOperatorRecyclingDetail(id: string | null) {
  const enabled = useEnabled();
  return useQuery<OperatorRequestDetail>({
    queryKey: queryKeys.operatorRecycling.detail(id ?? ""),
    queryFn: ({ signal }) => fetchOperatorRecyclingDetail(id ?? "", signal),
    enabled: enabled && id !== null && id.length > 0,
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });
}

/** Active recycling centres for the record form select. */
export function useOperatorRecyclingCenters() {
  const enabled = useEnabled();
  return useQuery<OperatorRecyclingCenter[]>({
    queryKey: queryKeys.operatorRecycling.centers(),
    queryFn: ({ signal }) => fetchOperatorRecyclingCenters(signal),
    enabled,
    staleTime: 60_000,
    retry: false,
  });
}

/** Save or correct recycling data for one item of a paid request. */
export function useSaveOperatorItemRecycling() {
  const queryClient = useQueryClient();
  return useMutation<
    OperatorRequestDetail,
    Error,
    { requestId: string; itemId: string; payload: OperatorRecyclingItemPayload }
  >({
    mutationFn: ({ requestId, itemId, payload }) =>
      saveOperatorItemRecycling(requestId, itemId, payload),
    onSuccess: (updated, { requestId }) => {
      queryClient.setQueryData(queryKeys.operatorRequests.detail(requestId), updated);
      queryClient.setQueryData(
        queryKeys.operatorRecycling.detail(requestId),
        updated,
      );
      invalidateRecyclingViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/** Mark a paid, fully processed request COMPLETED (final). */
export function useCompleteOperatorRequest() {
  const queryClient = useQueryClient();
  return useMutation<OperatorRequestDetail, Error, { id: string }>({
    mutationFn: ({ id }) => completeOperatorRequest(id),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.operatorRequests.detail(id), updated);
      queryClient.setQueryData(queryKeys.operatorRecycling.detail(id), updated);
      invalidateRecyclingViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}
