"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import { ApiError } from "@/lib/api";
import {
  approveAdminRequest,
  cancelAdminRequest,
  fetchAdminRequest,
  fetchAdminRequests,
  reassignAdminRequest,
  rejectAdminRequest,
  type AdminRequestDetail,
  type AdminRequestListFilters,
  type AdminRequestListResponse,
} from "@/lib/admin-requests";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** All customers' requests list; keeps previous rows visible while paging. */
export function useAdminRequestsList(filters: AdminRequestListFilters) {
  const enabled = useEnabled();
  return useQuery<AdminRequestListResponse>({
    queryKey: queryKeys.adminRequests.list(filters),
    queryFn: ({ signal }) => fetchAdminRequests(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** One request for admin review; 404 is final, so no retry. */
export function useAdminRequest(id: string | null) {
  const enabled = useEnabled();
  return useQuery<AdminRequestDetail>({
    queryKey: queryKeys.adminRequests.detail(id ?? ""),
    queryFn: ({ signal }) => fetchAdminRequest(id ?? "", signal),
    enabled: enabled && id !== null && id.length > 0,
    retry: false,
  });
}

function invalidateRequestViews(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.adminRequests.all() });
  // The same request is visible in the customer list/detail and operator
  // assignment counts, and lifecycle actions create notifications.
  void queryClient.invalidateQueries({ queryKey: queryKeys.customerRequests.all() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.adminOperators.all() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all() });
}

function refreshOnConflict(
  queryClient: ReturnType<typeof useQueryClient>,
  error: Error,
) {
  // 409 means someone changed the request state; 404 means it is gone.
  if (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  ) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.adminRequests.all() });
  }
}

/** Approve a REQUESTED request and assign an active operator. */
export function useApproveAdminRequest() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminRequestDetail,
    Error,
    { id: string; operatorId: string }
  >({
    mutationFn: ({ id, operatorId }) => approveAdminRequest(id, operatorId),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.adminRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/** Reassign an APPROVED/SCHEDULED request to a different active operator. */
export function useReassignAdminRequest() {
  const queryClient = useQueryClient();
  return useMutation<
    AdminRequestDetail,
    Error,
    { id: string; operatorId: string }
  >({
    mutationFn: ({ id, operatorId }) => reassignAdminRequest(id, operatorId),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.adminRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/** Reject a REQUESTED request with a required reason. */
export function useRejectAdminRequest() {
  const queryClient = useQueryClient();
  return useMutation<AdminRequestDetail, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) => rejectAdminRequest(id, reason),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.adminRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/** Cancel a pre-collection request with a required reason. */
export function useCancelAdminRequest() {
  const queryClient = useQueryClient();
  return useMutation<AdminRequestDetail, Error, { id: string; reason: string }>({
    mutationFn: ({ id, reason }) => cancelAdminRequest(id, reason),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.adminRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}
