import type { ReactNode } from "react";
import { AuthenticatedShellLayout } from "@/components/dashboard/authenticated-shell-layout";

export default function NotificationsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <AuthenticatedShellLayout>{children}</AuthenticatedShellLayout>;
}
