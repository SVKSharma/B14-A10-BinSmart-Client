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

export interface DashboardMonthlyCollectionsPoint {
  /** Dhaka calendar month `YYYY-MM`. */
  month: string;
  collectedRequests: number;
  collectedGrams: number;
}

export interface DashboardCategoryDistributionRow {
  categoryId: string | null;
  categoryName: string;
  categorySlug: string;
  actualGrams: number;
  requestCount: number;
}

/** Mirrors `OperatorDashboardDto` returned by `GET /api/operator/dashboard`. */
export interface OperatorDashboard {
  generatedAt: string;
  cards: {
    totalAssignedRequests: number;
    /** Currently assigned requests in `APPROVED`, waiting for a schedule. */
    newAssignedRequests: number;
    scheduledPickups: number;
    /** Assigned requests with a saved collection timestamp. */
    collectedRequests: number;
    completedRequests: number;
    totalCollectedGrams: number;
  };
  statusOverview: DashboardStatusCount[];
  monthlyCollections: DashboardMonthlyCollectionsPoint[];
  categoryDistribution: DashboardCategoryDistributionRow[];
}

/** Operator overview from `GET /api/operator/dashboard` (current assignments). */
export async function fetchOperatorDashboard(
  signal?: AbortSignal,
): Promise<OperatorDashboard> {
  return apiFetchData<OperatorDashboard>("/api/operator/dashboard", { signal });
}

export interface DashboardMonthlyRevenuePoint {
  /** Dhaka calendar month `YYYY-MM`. */
  month: string;
  amountPoisha: number;
  paymentCount: number;
}

export interface DashboardMonthlyWastePoint {
  /** Dhaka calendar month `YYYY-MM`. */
  month: string;
  collectedRequests: number;
  collectedGrams: number;
  recyclableGrams: number;
  nonRecyclableGrams: number;
}

export interface DashboardRecyclingBreakdown {
  processedGrams: number;
  recyclableGrams: number;
  nonRecyclableGrams: number;
  awaitingProcessingGrams: number;
}

export interface AdminAreaWiseRow {
  serviceAreaId: string;
  name: string;
  city: string;
  requestCount: number;
  collectedRequests: number;
  collectedGrams: number;
  revenuePoisha: number;
}

export interface AdminCenterPerformanceRow {
  /** Null belongs to the explicit "Unassigned" bucket. */
  centerId: string | null;
  name: string;
  address: string | null;
  processedItemCount: number;
  processedRequestCount: number;
  processedGrams: number;
  recyclableGrams: number;
  nonRecyclableGrams: number;
  /** Recyclable share of processed grams, 0–1 (0 when nothing is processed). */
  recyclableRate: number;
}

/** Mirrors `AdminDashboardDto` returned by `GET /api/admin/dashboard`. */
export interface AdminDashboard {
  generatedAt: string;
  cards: {
    totalCustomers: number;
    totalOperators: number;
    activeOperators: number;
    totalRequests: number;
    pendingRequests: number;
    scheduledPickups: number;
    completedRequests: number;
    totalWasteCollectedGrams: number;
    totalRecycledGrams: number;
    totalRevenuePoisha: number;
  };
  recyclingBreakdown: DashboardRecyclingBreakdown;
  statusDistribution: DashboardStatusCount[];
  monthlyRequests: DashboardMonthlyCountPoint[];
  monthlyRevenue: DashboardMonthlyRevenuePoint[];
  monthlyWaste: DashboardMonthlyWastePoint[];
  categoryDistribution: DashboardCategoryDistributionRow[];
  areaWise: AdminAreaWiseRow[];
  centerPerformance: AdminCenterPerformanceRow[];
}

/** Admin overview from `GET /api/admin/dashboard` (platform-wide records). */
export async function fetchAdminDashboard(
  signal?: AbortSignal,
): Promise<AdminDashboard> {
  return apiFetchData<AdminDashboard>("/api/admin/dashboard", { signal });
}

const DASHBOARD_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** `YYYY-MM` Dhaka bucket → `Dec 2026`; malformed input falls back to raw. */
export function formatDashboardMonth(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  const name = DASHBOARD_MONTH_NAMES[Number(match[2]) - 1];
  return name ? `${name} ${match[1]}` : month;
}

/** `YYYY-MM` Dhaka bucket → `Dec`; malformed input falls back to raw. */
export function formatDashboardMonthShort(month: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(month);
  if (!match) return month;
  return DASHBOARD_MONTH_NAMES[Number(match[2]) - 1] ?? month;
}
