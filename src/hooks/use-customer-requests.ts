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
  cancelCustomerRequest,
  fetchCustomerRequest,
  fetchCustomerRequests,
  type CustomerRequestDetail,
  type CustomerRequestListFilters,
  type CustomerRequestListResponse,
} from "@/lib/customer-requests";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** Customer-owned requests list; keeps previous rows visible while paging. */
export function useCustomerRequestsList(filters: CustomerRequestListFilters) {
  const enabled = useEnabled();
  return useQuery<CustomerRequestListResponse>({
    queryKey: queryKeys.customerRequests.list(filters),
    queryFn: ({ signal }) => fetchCustomerRequests(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** One own request; 404 (unknown or foreign) is final, so no retry. */
export function useCustomerRequest(id: string | null) {
  const enabled = useEnabled();
  return useQuery<CustomerRequestDetail>({
    queryKey: queryKeys.customerRequests.detail(id ?? ""),
    queryFn: ({ signal }) => fetchCustomerRequest(id ?? "", signal),
    enabled: enabled && id !== null && id.length > 0,
    retry: false,
  });
}

/** Cancel an own request with a required reason, refreshing list + detail. */
export function useCancelCustomerRequest() {
  const queryClient = useQueryClient();
  return useMutation<
    CustomerRequestDetail,
    Error,
    { id: string; reason: string }
  >({
    mutationFn: ({ id, reason }) => cancelCustomerRequest(id, reason),
    onSuccess: (updated, { id }) => {
      queryClient.setQueryData(queryKeys.customerRequests.detail(id), updated);
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customerRequests.all(),
      });
    },
    onError: (error) => {
      // A 409 means another device/admin changed the state, and a 404 means
      // the request is gone; refresh so the page shows the current truth.
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.customerRequests.all(),
        });
      }
    },
  });
}
