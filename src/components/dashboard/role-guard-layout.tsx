"use client";

import type { ReactNode } from "react";
import type { UserRole } from "@/lib/auth-types";
import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/**
 * Per-role layout guard: runs the shared AuthGate (forced password change →
 * customer onboarding → sign-in → role check → safe `next`) before rendering
 * the dashboard shell, so every nested route under the role area is covered.
 */
export function RoleGuardLayout({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  return (
    <AuthGate mode="roles" roles={[role]}>
      <DashboardShell role={role}>{children}</DashboardShell>
    </AuthGate>
  );
}
