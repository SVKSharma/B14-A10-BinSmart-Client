"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetchData } from "@/lib/api";
import {
  createCustomerRequest,
  type CustomerRequestCreatePayload,
  type CustomerRequestDetail,
} from "@/lib/customer-requests";
import type { PublicArea, PublicCategory } from "@/lib/public-types";
import { queryKeys } from "@/lib/query-keys";

export interface PickupCatalog {
  categories: PublicCategory[];
  areas: PublicArea[];
}

async function fetchPickupCatalog(signal?: AbortSignal): Promise<PickupCatalog> {
  const [categories, areas] = await Promise.all([
    apiFetchData<PublicCategory[]>("/api/public/categories", {
      signal,
      notifyOnAuthError: false,
    }),
    apiFetchData<PublicArea[]>("/api/public/areas", {
      signal,
      notifyOnAuthError: false,
    }),
  ]);
  return { categories, areas };
}

/** Fresh active categories + active service areas for the pickup wizard. */
export function usePickupCatalog() {
  return useQuery<PickupCatalog>({
    queryKey: queryKeys.publicCatalog.pickup(),
    queryFn: ({ signal }) => fetchPickupCatalog(signal),
    staleTime: 0,
  });
}

export function useCreateCustomerRequest() {
  const queryClient = useQueryClient();
  return useMutation<
    CustomerRequestDetail,
    Error,
    CustomerRequestCreatePayload
  >({
    mutationFn: (payload) => createCustomerRequest(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.customerRequests.all(),
      });
    },
  });
}
