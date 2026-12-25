import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/auth-gate";
import { RoleLandingPlaceholder } from "@/components/auth/role-landing-placeholder";

export const metadata: Metadata = {
  title: "Customer dashboard",
  description: "Your Bin Smart customer workspace for pickups, payments and recycling.",
};

export default function CustomerDashboardPage() {
  return (
    <RequireRole role="customer">
      <RoleLandingPlaceholder role="customer" />
    </RequireRole>
  );
}
