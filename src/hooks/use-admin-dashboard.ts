"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  fetchAdminDashboard,
  type AdminDashboard,
} from "@/lib/analytics";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/**
 * Admin platform dashboard overview. Always refreshed on mount so figures
 * reflect the latest requests, payments and recycling records city-wide.
 */
export function useAdminDashboard() {
  const enabled = useEnabled();
  return useQuery<AdminDashboard>({
    queryKey: queryKeys.adminDashboard.all(),
    queryFn: ({ signal }) => fetchAdminDashboard(signal),
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
