"use client";

import Link from "next/link";
import { LayoutDashboardIcon, LogInIcon, UserPlusIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { getRoleLandingPath } from "@/lib/auth-routes";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

/**
 * Minimal auth-aware actions for the temporary root design proof. The full
 * public navbar (with Home/About/Services/Categories and notifications) is
 * built in Section 10; this keeps the existing auth routes reachable from `/`.
 */
export function AuthNavActions({ className }: { className?: string }) {
  const { status, user } = useAuth();

  if (status === "loading") {
    return (
      <div
        className={cn("flex items-center gap-2", className)}
        aria-label="Checking your session"
        role="status"
      >
        <Skeleton className="h-9 w-24 rounded-full sm:w-32" />
      </div>
    );
  }

  if (status === "authenticated" && user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Link
          href={getRoleLandingPath(user.role)}
          className={cn(
            buttonVariants({ size: "sm" }),
            "px-3 sm:px-4",
          )}
        >
          <LayoutDashboardIcon aria-hidden="true" />
          Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1.5 sm:gap-2", className)}>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "px-2.5 sm:px-4",
        )}
      >
        <LogInIcon aria-hidden="true" />
        Login
      </Link>
      <Link
        href="/register"
        className={cn(buttonVariants({ size: "sm" }), "px-3 sm:px-4")}
      >
        <UserPlusIcon aria-hidden="true" />
        Register
      </Link>
    </div>
  );
}
