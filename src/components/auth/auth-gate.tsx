"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleAlertIcon, RotateCcwIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import type { MeUser, UserRole } from "@/lib/auth-types";
import {
  buildLoginUrl,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AppShellSkeleton,
  AuthCardSkeleton,
  SkeletonRegion,
} from "@/components/skeletons/primitives";

type GateMode = "roles" | "guest" | "change-password" | "complete-profile";

interface GateInnerProps {
  mode: GateMode;
  roles?: readonly UserRole[];
  nextParam?: string | null;
  children: ReactNode;
}

export function AuthLoadingCard({
  message = "Checking your session…",
}: {
  message?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60svh] w-full items-center justify-center px-4 py-12"
    >
      <div className="w-full max-w-md space-y-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <div className="space-y-2.5">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-2/3 rounded-full" />
        </div>
        <span className="sr-only">{message}</span>
      </div>
    </div>
  );
}

function GateError() {
  const { error, retry } = useAuth();
  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[60svh] w-full max-w-md flex-col items-center justify-center gap-4 px-4 py-12 text-center"
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <CircleAlertIcon aria-hidden="true" className="size-6" />
      </span>
      <div className="space-y-1.5">
        <h1 className="font-display text-2xl font-semibold text-foreground">
          We couldn&apos;t verify your session
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {error ?? "Please try again — your details haven't been lost."}
        </p>
      </div>
      <Button type="button" onClick={() => void retry()}>
        <RotateCcwIcon aria-hidden="true" />
        Try again
      </Button>
    </div>
  );
}

function resolveGateRedirect(
  mode: GateMode,
  roles: readonly UserRole[] | undefined,
  nextParam: string | null | undefined,
  user: MeUser | null,
  currentPath: string,
): string | null {
  if (mode === "guest") {
    if (!user) return null;
    return resolvePostAuthDestination(user, nextParam);
  }

  if (!user) {
    return buildLoginUrl(currentPath);
  }

  if (mode === "change-password") {
    // Forced change is handled first; otherwise any signed-in user may change
    // their password, but incomplete customers must finish onboarding first.
    if (user.mustChangePassword) return null;
    if (user.role === "customer" && !user.onboardingComplete) {
      return withNextParam("/complete-profile", nextParam);
    }
    return null;
  }

  if (mode === "complete-profile") {
    if (user.mustChangePassword) {
      return withNextParam("/change-password", nextParam);
    }
    if (user.role === "customer" && !user.onboardingComplete) return null;
    return resolvePostAuthDestination(user, nextParam);
  }

  // mode === "roles"
  const pendingNext = nextParam ?? currentPath;
  if (user.mustChangePassword) {
    return withNextParam("/change-password", pendingNext);
  }
  if (user.role === "customer" && !user.onboardingComplete) {
    return withNextParam("/complete-profile", pendingNext);
  }
  if (roles && !roles.includes(user.role)) return "/access-denied";
  return null;
}

function AuthGateInner({ mode, roles, nextParam, children }: GateInnerProps) {
  const { status, user } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const query = searchParams.toString();
  const currentPath = `${pathname}${query ? `?${query}` : ""}`;
  const redirectTo =
    status === "authenticated" || status === "unauthenticated"
      ? resolveGateRedirect(mode, roles, nextParam, user, currentPath)
      : null;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (status === "loading") return <GateLoading mode={mode} />;
  if (status === "error") return <GateError />;
  if (redirectTo) {
    return <GateLoading mode={mode} message="Redirecting…" />;
  }
  if (status === "unauthenticated" && mode !== "guest") {
    return <GateLoading mode={mode} message="Redirecting to sign in…" />;
  }
  if (status === "authenticated" && mode === "guest") {
    return <GateLoading mode={mode} message="Redirecting…" />;
  }
  return <>{children}</>;
}

/**
 * Shell-aware gate placeholder: private workspaces resolve into a sidebar +
 * topbar skeleton, auth screens into a card matching the form they gate.
 */
function GateLoading({
  mode,
  message,
}: {
  mode: GateMode;
  message?: string;
}) {
  if (mode === "roles") return <AppShellSkeleton />;
  const variant =
    mode === "change-password"
      ? "change-password"
      : mode === "complete-profile"
        ? "complete-profile"
        : "login";
  return (
    <SkeletonRegion label={message ?? "Checking your session…"}>
      <div className="min-h-[50svh]">
        <AuthCardSkeleton variant={variant} />
      </div>
    </SkeletonRegion>
  );
}

interface AuthGateProps {
  mode: GateMode;
  roles?: readonly UserRole[];
  nextParam?: string | null;
  children: ReactNode;
}

/**
 * Client-side route guard. Server APIs remain the security boundary; this
 * only routes people to the right screen with a consistent precedence:
 * forced password change → customer onboarding → role check → safe `next`.
 */
export function AuthGate({ mode, roles, nextParam, children }: AuthGateProps) {
  return (
    <Suspense fallback={<GateLoading mode={mode} />}>
      <AuthGateInner mode={mode} roles={roles} nextParam={nextParam}>
        {children}
      </AuthGateInner>
    </Suspense>
  );
}

/** Convenience wrappers for the common page-level guards. */
export function RequireRole({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  return (
    <AuthGate mode="roles" roles={[role]}>
      {children}
    </AuthGate>
  );
}

export function GuestOnly({
  nextParam,
  children,
}: {
  nextParam?: string | null;
  children: ReactNode;
}) {
  return (
    <AuthGate mode="guest" nextParam={nextParam}>
      {children}
    </AuthGate>
  );
}
