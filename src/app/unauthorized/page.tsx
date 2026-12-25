import type { Metadata } from "next";
import Link from "next/link";
import { LogInIcon, LockKeyholeIcon } from "lucide-react";
import { ErrorState } from "@/components/errors/error-state";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Sign in required",
  description: "Your Bin Smart session is missing or has expired. Sign in to continue.",
  robots: { index: false, follow: false },
};

export default function UnauthorizedPage() {
  return (
    <ErrorState
      code="401"
      eyebrow="Session required"
      title="Your session has ended."
      description="You need to be signed in to open that page. Sign in again and we'll take you straight back to your workspace."
      icon={<LockKeyholeIcon aria-hidden="true" />}
      actions={
        <>
          <Link href="/login" className={buttonVariants({ size: "lg" })}>
            <LogInIcon aria-hidden="true" />
            Sign in
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Back to home
          </Link>
        </>
      }
      footnote="Safe to retry — nothing you entered was submitted."
    />
  );
}
