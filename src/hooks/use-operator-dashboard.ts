"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/providers/auth-provider";
import {
  fetchOperatorDashboard,
  type OperatorDashboard,
} from "@/lib/analytics";
import { queryKeys } from "@/lib/query-keys";

function useEnabled(): boolean {
  const { status } = useAuth();
  return status === "authenticated";
}

/**
 * Operator-owned dashboard overview (current assignments only). Always
 * refreshed on mount so figures reflect the latest collections and recycling.
 */
export function useOperatorDashboard() {
  const enabled = useEnabled();
  return useQuery<OperatorDashboard>({
    queryKey: queryKeys.operatorDashboard.all(),
    queryFn: ({ signal }) => fetchOperatorDashboard(signal),
    enabled,
    staleTime: 0,
    refetchOnMount: "always",
  });
}
