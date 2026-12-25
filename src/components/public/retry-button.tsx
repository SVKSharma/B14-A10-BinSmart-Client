"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Re-runs the current server component render after a failed public catalog
 * fetch. Keeps the user on the page and disables itself while refreshing.
 */
export function PublicRetryButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      loading={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {!pending ? <RotateCcwIcon aria-hidden="true" /> : null}
      {pending ? "Retrying…" : label}
    </Button>
  );
}
