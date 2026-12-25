import type { ReactNode } from "react";
import { RoleGuardLayout } from "@/components/dashboard/role-guard-layout";

export default function OperatorLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <RoleGuardLayout role="operator">{children}</RoleGuardLayout>;
}
