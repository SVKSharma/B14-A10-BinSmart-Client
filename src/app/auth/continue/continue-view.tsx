"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcwIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import {
  getSafeNextPath,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import { AuthLoadingCard } from "@/components/auth/auth-gate";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * OAuth callback landing. Better Auth has already exchanged the code and set
 * the session cookie; this page reads authoritative identity from `/api/me`
 * before sending the person to their role landing, forced password change or
 * customer phone onboarding.
 */
export function ContinueView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = getSafeNextPath(searchParams.get("next"));
  const { status, user, error, retry } = useAuth();

  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(resolvePostAuthDestination(user, nextParam));
      router.refresh();
      return;
    }
    if (status === "unauthenticated") {
      router.replace(withNextParam("/login", nextParam));
    }
  }, [status, user, nextParam, router]);

  if (status === "error") {
    return (
      <div
        role="alert"
        className="mx-auto flex min-h-svh w-full max-w-md flex-col items-center justify-center gap-4 px-4 text-center"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-semibold text-foreground">
            We couldn&apos;t finish signing you in
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {error ?? "Please try again — your details haven't been lost."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button type="button" onClick={() => void retry()}>
            <RotateCcwIcon aria-hidden="true" />
            Try again
          </Button>
          <Link
            href={withNextParam("/login", nextParam)}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-background">
      <AuthLoadingCard
        message={
          status === "authenticated"
            ? "Taking you to your dashboard…"
            : "Finishing sign-in…"
        }
      />
    </div>
  );
}
