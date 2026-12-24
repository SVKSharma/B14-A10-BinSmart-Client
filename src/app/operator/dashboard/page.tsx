import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/auth-gate";
import { RoleLandingPlaceholder } from "@/components/auth/role-landing-placeholder";

export const metadata: Metadata = {
  title: "Operator dashboard",
  description: "Your Bin Smart operator workspace for assigned collections and recycling.",
};

export default function OperatorDashboardPage() {
  return (
    <RequireRole role="operator">
      <RoleLandingPlaceholder role="operator" />
    </RequireRole>
  );
}
