"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  fetchCustomerDashboard,
  type CustomerDashboard,
} from "@/lib/analytics";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/**
 * Customer-owned dashboard overview. Always refreshed when the overview mounts
 * so figures reflect the latest requests, payments and recycling records.
 */
export function useCustomerDashboard() {
  const enabled = useEnabled();
  return useQuery<CustomerDashboard>({
    queryKey: queryKeys.customerDashboard.all(),
    queryFn: ({ signal }) => fetchCustomerDashboard(signal),
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
