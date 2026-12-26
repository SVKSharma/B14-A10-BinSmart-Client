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
  fetchCustomerPayment,
  fetchCustomerPayments,
  isPaymentTerminalStatus,
  PAYMENT_RESULT_POLL_INTERVAL_MS,
  startCustomerPayment,
  type CustomerPaymentCheckout,
  type CustomerPaymentDetail,
  type CustomerPaymentListFilters,
  type CustomerPaymentListResponse,
} from "@/lib/payments";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/** Customer-owned payment attempts; keeps previous rows visible while paging. */
export function useCustomerPaymentsList(filters: CustomerPaymentListFilters) {
  const enabled = useEnabled();
  return useQuery<CustomerPaymentListResponse>({
    queryKey: queryKeys.customerPayments.list(filters),
    queryFn: ({ signal }) => fetchCustomerPayments(filters, signal),
    enabled,
    placeholderData: keepPreviousData,
  });
}

/** One own attempt (used by the details dialog); 404 is final, no retry. */
export function useCustomerPayment(
  id: string | null,
  options: { enabled?: boolean } = {},
) {
  const enabled = useEnabled();
  const extraEnabled = options.enabled ?? true;
  return useQuery<CustomerPaymentDetail>({
    queryKey: queryKeys.customerPayments.detail(id ?? ""),
    queryFn: ({ signal }) => fetchCustomerPayment(id ?? "", signal),
    enabled: enabled && extraEnabled && id !== null && id.length > 0,
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });
}

/**
 * Result-page query: polls `GET /api/customer/payments/:id` every 3 seconds
 * while the server reports PENDING and the tab is visible, then stops as soon
 * as the attempt is terminal (SUCCESS, FAILED, CANCELLED, NEEDS_REVIEW).
 * Returning to the tab always refreshes immediately. Never reads status from
 * redirect query parameters.
 */
export function useCustomerPaymentResult(id: string | null) {
  const enabled = useEnabled();
  return useQuery<CustomerPaymentDetail>({
    queryKey: queryKeys.customerPayments.detail(id ?? ""),
    queryFn: ({ signal }) => fetchCustomerPayment(id ?? "", signal),
    enabled: enabled && id !== null && id.length > 0,
    retry: false,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    refetchOnReconnect: true,
    refetchInterval: (query) => {
      if (query.state.status !== "success") return false;
      const status = query.state.data?.status;
      if (!status || isPaymentTerminalStatus(status)) return false;
      return PAYMENT_RESULT_POLL_INTERVAL_MS;
    },
    refetchIntervalInBackground: false,
  });
}

/**
 * Starts or resumes the hosted checkout for a request. On any state conflict
 * or gateway-start failure the server may have changed the request or attempt
 * status, so request and payment queries are refreshed.
 */
export function useStartCustomerPayment() {
  const queryClient = useQueryClient();
  return useMutation<CustomerPaymentCheckout, Error, string>({
    mutationFn: (requestId) => startCustomerPayment(requestId),
    onError: (error) => {
      if (
        error instanceof ApiError &&
        (error.status === 404 ||
          error.status === 409 ||
          error.status === 502 ||
          error.status === 504)
      ) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.customerRequests.all(),
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.customerPayments.all(),
        });
      }
    },
  });
}
