import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { ChangePasswordView } from "./change-password-view";

export const metadata: Metadata = {
  title: "Change password",
  description: "Update the password for your Bin Smart account.",
};

export default function ChangePasswordPage() {
  return (
    <AuthGate mode="change-password">
      <Suspense fallback={null}>
        <ChangePasswordView />
      </Suspense>
    </AuthGate>
  );
}
