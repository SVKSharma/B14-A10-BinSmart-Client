import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthGate } from "@/components/auth/auth-gate";
import { CompleteProfileView } from "./complete-profile-view";

export const metadata: Metadata = {
  title: "Complete your profile",
  description: "Add your mobile number to finish setting up your Bin Smart account.",
};

export default function CompleteProfilePage() {
  return (
    <AuthGate mode="complete-profile">
      <Suspense fallback={null}>
        <CompleteProfileView />
      </Suspense>
    </AuthGate>
  );
}
