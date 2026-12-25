import type { ReactNode } from "react";
import { RoleGuardLayout } from "@/components/dashboard/role-guard-layout";

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuardLayout role="admin">{children}</RoleGuardLayout>;
}
