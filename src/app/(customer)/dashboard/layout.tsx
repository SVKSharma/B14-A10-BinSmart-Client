import type { ReactNode } from "react";
import { RoleGuardLayout } from "@/components/dashboard/role-guard-layout";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuardLayout role="customer">{children}</RoleGuardLayout>;
}
