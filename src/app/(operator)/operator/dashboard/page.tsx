import type { Metadata } from "next";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";

export const metadata: Metadata = {
  title: "Operator dashboard",
  description: "Your Bin Smart operator workspace for assigned collections and recycling.",
};

export default function OperatorDashboardPage() {
  return <DashboardOverview role="operator" />;
}
