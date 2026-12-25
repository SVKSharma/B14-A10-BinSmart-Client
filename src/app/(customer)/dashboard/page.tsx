import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Customer dashboard",
  description: "Your Bin Smart customer workspace for pickups, payments and recycling.",
};

export default function CustomerDashboardPage() {
  return <DashboardOverview role="customer" />;
}
