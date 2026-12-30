"use client";

import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

interface GoogleButtonProps {
  loading?: boolean;
  disabled?: boolean;
  onClick: () => void;
  label?: string;
  className?: string;
}

/** Continues to Google OAuth; redirect is driven by Better Auth's client. */
export function GoogleButton({
  loading = false,
  disabled = false,
  onClick,
  label = "Continue with Google",
  className,
}: GoogleButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      loading={loading}
      disabled={disabled}
      onClick={onClick}
      className={cn("auth-google w-full", className)}
    >
      {!loading ? (
        <span className="auth-google__icon" aria-hidden="true">
          <GoogleIcon className="size-4" />
        </span>
      ) : null}
      <span>{label}</span>
    </Button>
  );
}
