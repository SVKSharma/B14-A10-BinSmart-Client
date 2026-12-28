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
    <>
      <a
        href="#continue-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
      >
        Skip to main content
      </a>
      <main
        id="continue-main"
        tabIndex={-1}
        className="flex min-h-svh w-full flex-col outline-none"
      >
        <Suspense fallback={<AuthLoadingCard message="Finishing sign-in…" />}>
          <ContinueView />
        </Suspense>
      </main>
    </>
  );
}
