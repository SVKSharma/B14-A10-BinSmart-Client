import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoadingCard } from "@/components/auth/auth-gate";
import { ContinueView } from "./continue-view";

export const metadata: Metadata = {
  title: "Finishing sign-in",
  description: "Completing your Bin Smart sign-in and opening your dashboard.",
  robots: { index: false, follow: false },
};

export default function AuthContinuePage() {
  return (
    <Suspense fallback={<AuthLoadingCard message="Finishing sign-in…" />}>
      <ContinueView />
    </Suspense>
  );
}
