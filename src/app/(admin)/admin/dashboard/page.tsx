import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Your Bin Smart admin workspace for city operations and platform oversight.",
};

export default function AdminDashboardPage() {
  return <DashboardOverview role="admin" />;
}
