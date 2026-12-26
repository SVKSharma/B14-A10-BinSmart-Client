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
  confirmOperatorFinalFee,
  fetchOperatorRequest,
  fetchOperatorRequests,
  recordOperatorCollection,
  scheduleOperatorRequest,
  type OperatorRequestCollectionPayload,
  type OperatorRequestDetail,
  type OperatorRequestListFilters,
  type OperatorRequestListResponse,
  type OperatorRequestSchedulePayload,
} from "@/lib/operator-requests";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** The signed-in operator's assigned requests; keeps rows visible while paging. */
export function useOperatorRequestsList(filters: OperatorRequestListFilters) {
  const enabled = useEnabled();
  return useQuery<OperatorRequestListResponse>({
    queryKey: queryKeys.operatorRequests.list(filters),
    queryFn: ({ signal }) => fetchOperatorRequests(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** One assigned request for the operator; 404 is final, so no retry. */
export function useOperatorRequest(id: string | null) {
  const enabled = useEnabled();
  return useQuery<OperatorRequestDetail>({
    queryKey: queryKeys.operatorRequests.detail(id ?? ""),
    queryFn: ({ signal }) => fetchOperatorRequest(id ?? "", signal),
    enabled: enabled && id !== null && id.length > 0,
    retry: false,
  });
}

function invalidateRequestViews(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  void queryClient.invalidateQueries({
    queryKey: queryKeys.operatorRequests.all(),
  });
  // The same request is visible to the customer and admin, and scheduling
  // creates a customer notification + timeline entry.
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
  // 409 means the request state changed underneath us; 404 means it is gone
  // or was reassigned to another operator.
  if (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  ) {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.operatorRequests.all(),
    });
  }
}

/** Confirm the pickup schedule (APPROVED → SCHEDULED) or reschedule (SCHEDULED). */
export function useScheduleOperatorRequest() {
  const queryClient = useQueryClient();
  return useMutation<
    OperatorRequestDetail,
    Error,
    { id: string } & OperatorRequestSchedulePayload
  >({
    mutationFn: ({ id, pickupDate, timeSlot }) =>
      scheduleOperatorRequest(id, { pickupDate, timeSlot }),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.operatorRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/**
 * Record actual collected weights (SCHEDULED → COLLECTED) or save a correction
 * while COLLECTED. The server recalculates the final fee; the returned detail
 * replaces the cached row and all related views refresh.
 */
export function useRecordOperatorCollection() {
  const queryClient = useQueryClient();
  return useMutation<
    OperatorRequestDetail,
    Error,
    { id: string; payload: OperatorRequestCollectionPayload }
  >({
    mutationFn: ({ id, payload }) => recordOperatorCollection(id, payload),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.operatorRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}

/**
 * Confirm the server-calculated final fee (COLLECTED → AWAITING_PAYMENT).
 * After this the actual weights and final fee are locked by the server.
 */
export function useConfirmOperatorFinalFee() {
  const queryClient = useQueryClient();
  return useMutation<OperatorRequestDetail, Error, { id: string }>({
    mutationFn: ({ id }) => confirmOperatorFinalFee(id),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.operatorRequests.detail(id), updated);
      invalidateRequestViews(queryClient);
    },
    onError: (error) => refreshOnConflict(queryClient, error),
  });
}
