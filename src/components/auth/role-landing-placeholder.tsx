"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CircleCheckIcon,
  HomeIcon,
  LogOutIcon,
  MailIcon,
  PhoneIcon,
  UserRoundIcon,
} from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ROLE_LABELS, type UserRole } from "@/lib/auth-types";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { UploadPreviewCard } from "@/components/uploads/upload-preview-card";

const ROLE_COPY: Record<
  UserRole,
  { eyebrow: string; title: string; description: string }
> = {
  customer: {
    eyebrow: "Customer workspace",
    title: "Your pickup desk is taking shape.",
    description:
      "This is your customer landing. Pickup requests, payments and recycling results will live here once the dashboard shell arrives.",
  },
  operator: {
    eyebrow: "Operator workspace",
    title: "Your collection route starts here.",
    description:
      "This is your operator landing. Assigned pickups, collection weights and recycling updates will live here once the dashboard shell arrives.",
  },
  admin: {
    eyebrow: "Admin workspace",
    title: "Your city operations view starts here.",
    description:
      "This is your admin landing. Categories, operators, requests and platform oversight will live here once the dashboard shell arrives.",
  },
};

interface RoleLandingPlaceholderProps {
  role: UserRole;
}

/**
 * Minimal guarded landing used while the full dashboard shell is built in a
 * later section. It shows only real session data the server just returned —
 * never sample metrics or fake activity.
 */
export function RoleLandingPlaceholder({ role }: RoleLandingPlaceholderProps) {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = ROLE_COPY[role];

  if (!user) return null;

  async function handleSignOut() {
    setError(null);
    setSigningOut(true);
    try {
      await signOut();
      router.replace("/login");
      router.refresh();
    } catch (caught) {
      setError(
        getApiErrorMessage(
          caught,
          "We couldn't sign you out. Please try again.",
        ),
      );
      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border/80">
        <div className="mx-auto flex min-h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-8">
          <Link
            href="/"
            aria-label="Bin Smart home"
            className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <BrandLogo />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-8 sm:py-14">
        <div className="max-w-2xl space-y-3">
          <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
            {copy.eyebrow}
          </p>
          <h1 className="font-display text-[2.2rem] leading-[1.06] font-semibold tracking-[-0.035em] text-foreground sm:text-[2.75rem]">
            {copy.title}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {copy.description}
          </p>
        </div>

        <Card className="mt-8 max-w-2xl">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <CardTitle className="font-display text-xl">{user.name}</CardTitle>
                <CardDescription>
                  Signed in with the {ROLE_LABELS[role].toLowerCase()} role.
                </CardDescription>
              </div>
              <StatusBadge tone="success" icon={<CircleCheckIcon aria-hidden="true" />}>
                Session active
              </StatusBadge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {error ? <FormAlert tone="error">{error}</FormAlert> : null}

            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <UserRoundIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Role</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {ROLE_LABELS[role]}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <MailIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Email</dt>
                  <dd className="text-sm font-medium break-all text-foreground">
                    {user.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 px-3.5 py-3 sm:col-span-2">
                <PhoneIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Mobile number</dt>
                  <dd className="text-sm font-medium text-foreground">
                    {user.phone ?? "Not added yet"}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>

          <CardFooter className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              loading={signingOut}
              onClick={() => void handleSignOut()}
            >
              {!signingOut ? <LogOutIcon aria-hidden="true" /> : null}
              Sign out
            </Button>
            <Link
              href="/"
              className={buttonVariants({ variant: "ghost", size: "default" })}
            >
              <HomeIcon aria-hidden="true" />
              Back to home
            </Link>
          </CardFooter>
        </Card>

        <UploadPreviewCard />
      </main>
    </div>
  );
}
