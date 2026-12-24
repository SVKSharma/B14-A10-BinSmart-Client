"use client";

import { useEffect } from "react";
import Link from "next/link";
import { HomeIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react";
import { ErrorState } from "@/components/errors/error-state";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error && typeof error === "object" && "digest" in error
      ? String((error as { digest?: unknown }).digest ?? "")
      : "";

  return (
    <ErrorState
      code="500"
      eyebrow="Unexpected stop"
      title="This route slipped out of the loop."
      description="Something went wrong while rendering this page. Try again in a moment — if it keeps happening, head back home and return shortly."
      icon={<TriangleAlertIcon aria-hidden="true" />}
      actions={
        <>
          <Button type="button" size="lg" onClick={() => retry()}>
            <RotateCcwIcon aria-hidden="true" />
            Try again
          </Button>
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
        digest ? `Reference: ${digest}` : "Your account and saved data are safe."
      }
    />
  );
}
