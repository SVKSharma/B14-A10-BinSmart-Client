"use client";

import Link from "next/link";
import { ArrowRightIcon, HomeIcon, LogInIcon, ShieldAlertIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { getRoleLandingPath } from "@/lib/auth-routes";
import { ROLE_LABELS } from "@/lib/auth-types";
import { ErrorState } from "@/components/errors/error-state";
import { AuthLoadingCard } from "@/components/auth/auth-gate";
import { buttonVariants } from "@/components/ui/button";

export function AccessDeniedActions() {
  const { status, user } = useAuth();

  // Wait for the authoritative `/api/me` answer so the recovery action and
  // description don't flash the signed-out variant for a signed-in user.
  if (status === "loading") {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <AuthLoadingCard message="Checking which workspace you can open…" />
      </div>
    );
  }

  const signedIn = status === "authenticated" && user;

  const description = signedIn
    ? `You're signed in with the ${ROLE_LABELS[user.role].toLowerCase()} role, so this workspace isn't part of your account. Head to your own dashboard to keep going.`
    : "This workspace belongs to a different Bin Smart role. Sign in with the right account to open it.";

  return (
    <ErrorState
      code="403"
      eyebrow="Access denied"
      title="This isn't your workspace."
      description={description}
      icon={<ShieldAlertIcon aria-hidden="true" />}
      actions={
        <>
          {signedIn ? (
            <Link
              href={getRoleLandingPath(user.role)}
              className={buttonVariants({ size: "lg" })}
            >
              Go to {ROLE_LABELS[user.role].toLowerCase()} dashboard
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          ) : (
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              <LogInIcon aria-hidden="true" />
              Sign in
            </Link>
          )}
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            <HomeIcon aria-hidden="true" />
            Back to home
          </Link>
        </>
      }
      footnote={
        signedIn
          ? `Signed in as ${user.email}`
          : "Wrong account? Sign in with the account that owns this workspace."
      }
    />
  );
}
