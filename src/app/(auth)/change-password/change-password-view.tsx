"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, KeyRoundIcon, LogOutIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, apiFetchData, getApiErrorMessage } from "@/lib/api";
import { clearAuthToken } from "@/lib/auth-token";
import { toFriendlyApiError } from "@/lib/auth-error-messages";
import {
  getSafeNextPath,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import type { MeUser } from "@/lib/auth-types";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/lib/validation";
import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleIcon } from "@/components/auth/google-icon";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

function ChangePasswordForm({ nextParam }: { nextParam: string | null }) {
  const router = useRouter();
  const { user, refresh, signOut } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const forced = Boolean(user?.mustChangePassword);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: ChangePasswordValues) {
    setFormError(null);
    let updated: MeUser;
    try {
      updated = await apiFetchData<MeUser>("/api/me/change-password", {
        method: "POST",
        body: {
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        },
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.code === "INVALID_PASSWORD") {
          setError("currentPassword", {
            type: "server",
            message: "That current password is incorrect.",
          });
          setFormError("That current password is incorrect. Check it and try again.");
          return;
        }
        for (const field of caught.fields) {
          const key = field.path.split(".").pop();
          if (key === "currentPassword" || key === "newPassword") {
            setError(key, { type: "server", message: field.message });
          }
        }
        setFormError(toFriendlyApiError(caught).message);
        return;
      }
      setFormError(
        getApiErrorMessage(caught, "We couldn't change your password. Please try again."),
      );
      return;
    }

    // The server rotated the session cookie and cleared mustChangePassword.
    // Re-read `/api/me` so the guard sees the authoritative new state, and use
    // the mutation response as a fallback if that follow-up read fails.
    reset();
    // The password change rotated the Better Auth session cookie, so the old
    // JWT is bound to a revoked session: clear it before the next API call.
    clearAuthToken();
    const me = await refresh();
    router.replace(resolvePostAuthDestination(me ?? updated, nextParam));
    router.refresh();
  }

  async function onSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      router.replace(withNextParam("/login", nextParam));
    } catch (caught) {
      setFormError(getApiErrorMessage(caught, "We couldn't sign you out. Please try again."));
      setSigningOut(false);
    }
  }

  // Google-only accounts have no Bin Smart password to update. This can only
  // be reached by typing the URL (the profile card hides the link), so show a
  // clear explanation and route back to the dashboard instead of a dead form.
  if (user && !user.hasPassword && !forced) {
    return (
      <AuthCard
        eyebrow="Google sign-in"
        title="You're signed in with Google."
        description="This account uses Google to sign in, so there's no Bin Smart password to change here."
        footer={
          <p>
            <Link
              href={resolvePostAuthDestination(user, nextParam)}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to your dashboard
            </Link>
          </p>
        }
      >
        <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 px-3.5 py-3.5 text-sm leading-relaxed font-medium text-muted-foreground">
          <GoogleIcon aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
          <p>
            Manage your password from your Google Account security settings.
            Next time you sign in to Bin Smart, choose &ldquo;Continue with
            Google&rdquo;.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow={forced ? "Temporary password" : "Password update"}
      title={forced ? "Choose your own password." : "Change your password."}
      description={
        forced
          ? "Your operator account was created with a temporary password. Replace it now to unlock your dashboard."
          : "Use at least 8 characters with a letter and a number. Changing it signs out your other devices."
      }
      footer={
        forced ? (
          <button
            type="button"
            onClick={() => void onSignOut()}
            disabled={signingOut || isSubmitting}
            className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline disabled:opacity-60"
          >
            <LogOutIcon aria-hidden="true" className="size-3.5" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        ) : (
          <p>
            Changed your mind?{" "}
            <Link
              href={user ? resolvePostAuthDestination(user, nextParam) : "/dashboard"}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Back to your dashboard
            </Link>
          </p>
        )
      }
    >
      <div className="space-y-4">
        {forced ? (
          <div className="flex items-start gap-3 rounded-xl border border-clay/40 bg-clay/12 px-3.5 py-3 text-sm leading-relaxed text-foreground">
            <KeyRoundIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-clay" />
            <p>
              First sign-in with a temporary password. You must set a new password
              before opening any dashboard or API.
            </p>
          </div>
        ) : null}

        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          aria-busy={isSubmitting || undefined}
        >
          <FormField
            id="change-current-password"
            label="Current password"
            error={errors.currentPassword?.message}
            required
          >
            <PasswordInput
              {...register("currentPassword")}
              autoComplete="current-password"
              placeholder="Your current or temporary password"
              disabled={isSubmitting}
            />
          </FormField>

          <FormField
            id="change-new-password"
            label="New password"
            description="At least 8 characters, including a letter and a number."
            error={errors.newPassword?.message}
            required
          >
            <PasswordInput
              {...register("newPassword")}
              autoComplete="new-password"
              placeholder="Choose a new password"
              disabled={isSubmitting}
            />
          </FormField>

          <FormField
            id="change-confirm-password"
            label="Confirm new password"
            error={errors.confirmPassword?.message}
            required
          >
            <PasswordInput
              {...register("confirmPassword")}
              autoComplete="new-password"
              placeholder="Repeat the new password"
              disabled={isSubmitting}
            />
          </FormField>

          <Button
            type="submit"
            size="lg"
            className="auth-submit w-full"
            loading={isSubmitting}
            disabled={signingOut}
          >
            {forced ? "Set password and continue" : "Update password"}
            {!isSubmitting ? (
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            ) : null}
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}

export function ChangePasswordView() {
  const searchParams = useSearchParams();
  const nextParam = getSafeNextPath(searchParams.get("next"));

  return <ChangePasswordForm nextParam={nextParam} />;
}
