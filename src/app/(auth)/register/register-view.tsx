"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, LeafIcon, ShieldCheckIcon, WalletIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { authClient, normalizeAuthError } from "@/lib/auth-client";
import { clearAuthToken } from "@/lib/auth-token";
import {
  fieldForAuthErrorCode,
  getAuthErrorMessage,
  getOAuthErrorMessage,
} from "@/lib/auth-error-messages";
import {
  getSafeNextPath,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import { startGoogleSignIn } from "@/lib/google-sign-in";
import {
  normalizePhone,
  registerSchema,
  type RegisterValues,
} from "@/lib/validation";
import { AuthCard } from "@/components/auth/auth-card";
import { GuestOnly } from "@/components/auth/auth-gate";
import { AuthModeSwitch } from "@/components/auth/auth-mode-switch";
import { emitAuthSignal } from "@/components/auth/auth-signal";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const BENEFITS = [
  { icon: LeafIcon, title: "Doorstep pickups" },
  { icon: ShieldCheckIcon, title: "Verified weights" },
  { icon: WalletIcon, title: "Pay after weighing" },
] as const;

function RegisterForm({ nextParam }: { nextParam: string | null }) {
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
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    // Avoid blur-time error messages shifting fields while the pointer is
    // moving to the next input; revalidate as the user fixes them.
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    emitAuthSignal("submit");
    let result: Awaited<ReturnType<typeof authClient.signUp.email>>;
    try {
      result = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: normalizePhone(values.phone) ?? values.phone.trim(),
        password: values.password,
      });
    } catch (caught) {
      const normalized = normalizeAuthError(
        caught,
        "We couldn't create your account. Please try again.",
      );
      setFormError(getAuthErrorMessage(normalized.code, normalized.message));
      emitAuthSignal("error");
      return;
    }

    if (result.error) {
      const normalized = normalizeAuthError(
        result.error,
        "We couldn't create your account. Please try again.",
      );
      const message = getAuthErrorMessage(normalized.code, normalized.message);
      const field = fieldForAuthErrorCode(normalized.code);
      if (field && field in values) {
        setError(field as keyof RegisterValues, { type: "server", message });
        setFormError(message);
      } else {
        setFormError(message);
      }
      emitAuthSignal("error");
      return;
    }

    // Sign-up auto signs in (email/password). Resolve authoritative flags
    // from `/api/me` rather than assuming where a new customer lands.
    emitAuthSignal("success");
    clearAuthToken();
    const me = await refresh();
    if (me) {
      router.replace(resolvePostAuthDestination(me, nextParam));
    } else {
      router.replace(withNextParam("/login", nextParam));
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
  const loginHref = withNextParam("/login", nextParam);
  const passwordValue = useWatch({ control, name: "password" }) ?? "";

  return (
    <>
      <AuthModeSwitch active="register" nextParam={nextParam} />
      <AuthCard
        eyebrow="Join the loop"
        title="Create your account."
        description="Start with your details — you'll add a pickup window only when you're ready to send waste out."
        footer={
          <p>
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Sign in instead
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
            label="Sign up with Google"
          />

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="metric text-[10px] tracking-[0.16em] text-muted-foreground/80 uppercase">
              or use your email
            </span>
            <Separator className="flex-1" />
          </div>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            aria-busy={isSubmitting || undefined}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="register-name"
                label="Full name"
                error={errors.name?.message}
                required
              >
                <Input
                  {...register("name")}
                  className="auth-input"
                  type="text"
                  autoComplete="name"
                  placeholder="Ayesha Rahman"
                  disabled={busy}
                />
              </FormField>

              <FormField
                id="register-phone"
                label="Mobile number"
                error={errors.phone?.message}
                required
              >
                <Input
                  {...register("phone")}
                  className="auth-input"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="01712345678"
                  disabled={busy}
                />
              </FormField>
            </div>

            <FormField
              id="register-email"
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

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="register-password"
                label="Password"
                error={errors.password?.message}
                required
              >
                <PasswordInput
                  {...register("password")}
                  autoComplete="new-password"
                  placeholder="Create a password"
                  disabled={busy}
                />
              </FormField>

              <FormField
                id="register-confirm-password"
                label="Confirm password"
                error={errors.confirmPassword?.message}
                required
              >
                <PasswordInput
                  {...register("confirmPassword")}
                  autoComplete="new-password"
                  placeholder="Repeat it"
                  disabled={busy}
                />
              </FormField>
            </div>

            <PasswordStrength password={passwordValue} />

            <ul className="grid gap-2 sm:grid-cols-3">
              {BENEFITS.map((benefit) => (
                <li
                  key={benefit.title}
                  className="flex items-center gap-2 rounded-xl border border-border/60 bg-muted/35 px-2.5 py-2 text-[11px] leading-tight font-medium text-muted-foreground"
                >
                  <benefit.icon
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-primary"
                  />
                  <span>{benefit.title}</span>
                </li>
              ))}
            </ul>

            <Button
              type="submit"
              size="lg"
              className="auth-submit w-full"
              loading={isSubmitting}
              disabled={busy}
            >
              Create account
              {!isSubmitting ? (
                <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
              ) : null}
            </Button>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Customer signup only. Operator accounts are created by Bin Smart.
            </p>
          </form>
        </div>
      </AuthCard>
    </>
  );
}

export function RegisterView() {
  const searchParams = useSearchParams();
  const nextParam = getSafeNextPath(searchParams.get("next"));

  return (
    <GuestOnly nextParam={nextParam}>
      <RegisterForm nextParam={nextParam} />
    </GuestOnly>
  );
}
