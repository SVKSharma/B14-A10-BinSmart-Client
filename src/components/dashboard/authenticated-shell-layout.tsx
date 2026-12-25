"use client";

import type { ReactNode } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { useAuth } from "@/providers/auth-provider";

function SharedShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  return <DashboardShell role={user.role}>{children}</DashboardShell>;
}

/**
 * Layout guard for routes shared by every authenticated role (for example
 * `/notifications`). It applies the same AuthGate precedence as role layouts
 * (forced password change → customer onboarding → sign-in), then renders the
 * shell for the user's own role so accents, navigation, breadcrumbs and the
 * account menu stay consistent.
 */
export function AuthenticatedShellLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate mode="roles">
      <SharedShell>{children}</SharedShell>
    </AuthGate>
  );
}
