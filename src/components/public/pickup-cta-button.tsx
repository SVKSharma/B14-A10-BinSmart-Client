"use client";

import Link from "next/link";
import {
  ArrowRightIcon,
  LayoutDashboardIcon,
  TruckIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getRoleLandingPath } from "@/lib/auth-routes";
import { buttonVariants } from "@/components/ui/button";

/** Logged-out visitors register then continue to the pickup wizard. */
const GUEST_PICKUP_HREF = "/register?next=/dashboard/request-pickup";
const PICKUP_WIZARD_PATH = "/dashboard/request-pickup";

interface PickupCtaButtonProps {
  className?: string;
  label?: string;
  size?: "sm" | "default" | "lg";
  variant?: "default" | "outline" | "secondary";
  /** Optional internal wizard path (for example area-prefilled pickup). */
  nextPath?: string;
}

/**
 * Role-aware "Request Waste Pickup" action used across public pages:
 * guests → register (preserving the wizard target), customers → the pickup
 * wizard, staff → their own role dashboard. Keeps a real link at all times;
 * the href upgrades once the session resolves.
 */
export function PickupCtaButton({
  className,
  label = "Request Waste Pickup",
  size = "lg",
  variant = "default",
  nextPath,
}: PickupCtaButtonProps) {
  const { status, user } = useAuth();
  const signedIn = status === "authenticated" && user !== null;
  const wizardPath = nextPath ?? PICKUP_WIZARD_PATH;
  const guestHref =
    wizardPath === PICKUP_WIZARD_PATH
      ? GUEST_PICKUP_HREF
      : `/register?next=${encodeURIComponent(wizardPath)}`;

  const href = !signedIn || !user
    ? guestHref
    : user.role === "customer"
      ? wizardPath
      : getRoleLandingPath(user.role);

  const destination = signedIn && user ? user.role : "guest";
  const LeadingIcon =
    signedIn && user && user.role !== "customer" ? LayoutDashboardIcon : TruckIcon;

  return (
    <Link
      href={href}
      data-public-cta="pickup"
      data-cta-destination={destination}
      className={cn(buttonVariants({ variant, size }), className)}
    >
      <LeadingIcon data-icon="inline-start" aria-hidden="true" />
      {label}
      <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
    </Link>
  );
}
