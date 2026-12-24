import type { Metadata } from "next";
import { RequireRole } from "@/components/auth/auth-gate";
import { RoleLandingPlaceholder } from "@/components/auth/role-landing-placeholder";

export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Your Bin Smart admin workspace for city operations and platform oversight.",
};

export default function AdminDashboardPage() {
  return (
    <RequireRole role="admin">
      <RoleLandingPlaceholder role="admin" />
    </RequireRole>
  );
}
