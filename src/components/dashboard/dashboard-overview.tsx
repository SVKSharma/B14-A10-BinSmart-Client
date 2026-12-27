"use client";

import type { UserRole } from "@/lib/auth-types";
import { CustomerDashboardOverview } from "@/components/dashboard/customer-dashboard-overview";
import { OperatorDashboardOverview } from "@/components/dashboard/operator-dashboard-overview";
import { AdminDashboardOverview } from "@/components/dashboard/admin-dashboard-overview";

/**
 * Role overview dispatcher. Each workspace lands on its live dashboard:
 * customer (Section 25), operator (Section 26) and admin (Section 27).
 */
export function DashboardOverview({ role }: { role: UserRole }) {
  if (role === "customer") return <CustomerDashboardOverview />;
  if (role === "operator") return <OperatorDashboardOverview />;
  return <AdminDashboardOverview />;
}
