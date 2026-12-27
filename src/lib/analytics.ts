import { apiFetchData } from "@/lib/api";
import type { CustomerRequestSummary } from "@/lib/customer-requests";
import type { RequestStatus } from "@/lib/request-status";

/**
 * Client contract for the role-scoped dashboard APIs (Section 24 server).
 * Every value comes from real records aggregated on the server; the client
 * only formats integer grams / poisha and never computes metrics itself.
 */

export interface DashboardStatusCount {
  status: RequestStatus;
  count: number;
}

export interface DashboardMonthlyCountPoint {
  /** Dhaka calendar month `YYYY-MM`. */
  month: string;
  count: number;
}

/** Mirrors `CustomerDashboardDto` returned by `GET /api/customer/dashboard`. */
export interface CustomerDashboard {
  generatedAt: string;
  cards: {
    totalRequests: number;
    /** Own `REQUESTED` + `APPROVED` requests. */
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedGrams: number;
    totalAmountPaidPoisha: number;
  };
  statusOverview: DashboardStatusCount[];
  monthlyRequests: DashboardMonthlyCountPoint[];
  recentRequests: CustomerRequestSummary[];
}

/** Customer overview from `GET /api/customer/dashboard` (own records only). */
export async function fetchCustomerDashboard(
  signal?: AbortSignal,
): Promise<CustomerDashboard> {
  return apiFetchData<CustomerDashboard>("/api/customer/dashboard", { signal });
}
