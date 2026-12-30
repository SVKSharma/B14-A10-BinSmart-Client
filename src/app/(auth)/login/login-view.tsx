"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { authClient, normalizeAuthError } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import {
  getAuthErrorMessage,
  getOAuthErrorMessage,
} from "@/lib/auth-error-messages";
import {
  getSafeNextPath,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import { startGoogleSignIn } from "@/lib/google-sign-in";
import { loginSchema, type LoginValues } from "@/lib/validation";
import { AuthCard } from "@/components/auth/auth-card";
import { GuestOnly } from "@/components/auth/auth-gate";
import { AuthModeSwitch } from "@/components/auth/auth-mode-switch";
import { emitAuthSignal } from "@/components/auth/auth-signal";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

function LoginForm({ nextParam }: { nextParam: string | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const [formError, setFormError] = useState<string | null>(() =>
    getOAuthErrorMessage(searchParams.get("error")),
  );
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
    // Validate when the user submits, then revalidate on change. Blur-time
    // errors shift the next field out from under the pointer mid-click.
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    emitAuthSignal("submit");
    let result: Awaited<ReturnType<typeof authClient.signIn.email>>;
    try {
      result = await authClient.signIn.email({
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });
    } catch (caught) {
      const normalized = normalizeAuthError(
        caught,
        "We couldn't sign you in. Please try again.",
      );
      setFormError(getAuthErrorMessage(normalized.code, normalized.message));
      emitAuthSignal("error");
      return;
    }

    if (result.error) {
      const normalized = normalizeAuthError(
        result.error,
        "We couldn't sign you in. Please try again.",
      );
      setFormError(getAuthErrorMessage(normalized.code, normalized.message));
      emitAuthSignal("error");
      return;
    }

    // Session cookie is now set (new session): drop any previous in-memory
    // JWT, then re-read `/api/me` for the authoritative role flags.
    emitAuthSignal("success");
    clearAuthToken();
    const me = await refresh();
    if (me) {
      router.replace(resolvePostAuthDestination(me, nextParam));
    } else {
      router.replace("/auth/continue");
    }
    router.refresh();
  }

  async function onGoogleClick() {
    setFormError(null);
    clearErrors();
    setGoogleLoading(true);
    const { error } = await startGoogleSignIn(nextParam);
    if (error) {
      setFormError(error);
      emitAuthSignal("error");
      setGoogleLoading(false);
    }
  }

  const busy = isSubmitting || googleLoading;
  const registerHref = withNextParam("/register", nextParam);

  return (
    <>
      <AuthModeSwitch active="login" nextParam={nextParam} />
      <AuthCard
        eyebrow="Welcome back"
        title="Sign in to your bin."
        description="Track pickups, see verified weights and keep every recycling handover in one place."
        footer={
          <p>
            New to Bin Smart?{" "}
            <Link
              href={registerHref}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Create a customer account
            </Link>
          </p>
        }
      >
        <div className="space-y-4">
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <GoogleButton
            loading={googleLoading}
            disabled={busy}
            onClick={() => void onGoogleClick()}
          />

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="metric text-[10px] tracking-[0.16em] text-muted-foreground/80 uppercase">
              or continue with email
            </span>
            <Separator className="flex-1" />
          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            aria-busy={isSubmitting || undefined}
          >
            <FormField
              id="login-email"
              label="Email address"
              error={errors.email?.message}
              required
            >
              <Input
                {...register("email")}
                className="auth-input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={busy}
              />
            </FormField>

            <FormField
              id="login-password"
              label="Password"
              error={errors.password?.message}
              required
            >
              <PasswordInput
                {...register("password")}
                autoComplete="current-password"
                placeholder="Your password"
                disabled={busy}
              />
            </FormField>

            <Button
              type="submit"
              size="lg"
              className="auth-submit w-full"
              loading={isSubmitting}
              disabled={busy}
            >
              Sign in
              {!isSubmitting ? (
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              ) : null}
            </Button>
          </form>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Operator and admin accounts are created by Bin Smart. Sign in with the
            temporary password you were given, and you&apos;ll be asked to change
            it first.
          </p>
        </div>
      </AuthCard>
    </>
  );
}

export function LoginView() {
  const searchParams = useSearchParams();
  const nextParam = getSafeNextPath(searchParams.get("next"));

  return (
    <GuestOnly nextParam={nextParam}>
      <LoginForm nextParam={nextParam} />
    </GuestOnly>
  );
}
