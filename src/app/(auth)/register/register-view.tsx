"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, HouseIcon, LeafIcon, ShieldCheckIcon, TruckIcon, WalletIcon } from "lucide-react";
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
  ACCOUNT_TYPE_OPTIONS,
  normalizePhone,
  registerSchema,
  type RegisterValues,
} from "@/lib/validation";
import { AuthCard } from "@/components/auth/auth-card";
import { GuestOnly } from "@/components/auth/auth-gate";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleButton } from "@/components/auth/google-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const BENEFITS = [
  {
    icon: LeafIcon,
    text: "Request pickups for plastic, paper, glass, metal and more.",
  },
  {
    icon: ShieldCheckIcon,
    text: "Every weight is logged by a verified collector.",
  },
  {
    icon: WalletIcon,
    text: "Pay only after the collected weight is confirmed.",
  },
] as const;

const OPERATOR_BENEFITS = [
  {
    icon: TruckIcon,
    text: "See only the pickup requests an admin assigns to you.",
  },
  {
    icon: ShieldCheckIcon,
    text: "Record collected weights and confirm the final fee.",
  },
  {
    icon: WalletIcon,
    text: "Log recycling after payment and complete processed requests.",
  },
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
      accountType: "customer",
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
    mode: "onTouched",
  });
  const accountType = useWatch({ control, name: "accountType" });

  async function onSubmit(values: RegisterValues) {
    setFormError(null);
    let result: Awaited<ReturnType<typeof authClient.signUp.email>>;
    try {
      result = await authClient.signUp.email({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: normalizePhone(values.phone) ?? values.phone.trim(),
        password: values.password,
        accountType: values.accountType,
      });
    } catch (caught) {
      const normalized = normalizeAuthError(
        caught,
        "We couldn't create your account. Please try again.",
      );
      setFormError(getAuthErrorMessage(normalized.code, normalized.message));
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
      return;
    }

    // Sign-up auto signs in (email/password). Resolve authoritative flags
    // from `/api/me` rather than assuming where a new customer lands.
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
    if (accountType !== "customer") {
      setFormError(
        "Google sign-up creates customer accounts. Use your email to register as an operator, or choose Customer.",
      );
      return;
    }
    setGoogleLoading(true);
    const { error } = await startGoogleSignIn(nextParam);
    if (error) {
      setFormError(error);
      setGoogleLoading(false);
    }
  }

  const busy = isSubmitting || googleLoading;
  const googleDisabled = busy || accountType !== "customer";
  const loginHref = withNextParam("/login", nextParam);

  return (
    <AuthCard
      eyebrow="Join the loop"
      title="Create your Bin Smart account."
      description="Choose how you'll use Bin Smart, then add your details. Customers request pickups; operators collect and record recycling."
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
          disabled={googleDisabled}
          onClick={() => void onGoogleClick()}
          label="Sign up with Google"
        />
        <p className="text-center text-xs leading-relaxed text-muted-foreground">
          Google sign-up creates a customer account.
        </p>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">or use your email</span>
          <Separator className="flex-1" />
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          aria-busy={isSubmitting || undefined}
        >
          <fieldset
            className="space-y-2"
            aria-describedby={errors.accountType ? "register-account-type-error" : undefined}
          >
            <legend className="text-sm font-medium leading-none">
              Account type
              <span className="text-destructive" aria-hidden="true">
                {" "}*
              </span>
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {ACCOUNT_TYPE_OPTIONS.map((option) => {
                const Icon = option.value === "customer" ? HouseIcon : TruckIcon;
                return (
                  <label key={option.value} className="block cursor-pointer">
                    <input
                      type="radio"
                      value={option.value}
                      {...register("accountType")}
                      aria-describedby={
                        errors.accountType ? "register-account-type-error" : undefined
                      }
                      disabled={busy}
                      className="peer sr-only"
                    />
                    <span className="flex h-full items-start gap-3 rounded-xl border border-border bg-card p-3 transition-colors peer-checked:border-primary peer-checked:bg-primary/5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
                      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span className="min-w-0 space-y-0.5">
                        <span className="block text-sm font-medium text-foreground">
                          {option.label}
                        </span>
                        <span className="block text-xs leading-relaxed text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.accountType?.message ? (
              <p
                id="register-account-type-error"
                role="alert"
                className="text-sm leading-snug text-destructive"
              >
                {errors.accountType.message}
              </p>
            ) : null}
          </fieldset>

          <FormField id="register-name" label="Full name" error={errors.name?.message} required>
            <Input
              {...register("name")}
              type="text"
              autoComplete="name"
              placeholder="Ayesha Rahman"
              disabled={busy}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="register-email"
              label="Email address"
              error={errors.email?.message}
              required
              className="sm:col-span-2"
            >
              <Input
                {...register("email")}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                disabled={busy}
              />
            </FormField>

            <FormField
              id="register-phone"
              label="Mobile number"
              description="Bangladeshi mobile, e.g. 01712345678."
              error={errors.phone?.message}
              required
              className="sm:col-span-2"
            >
              <Input
                {...register("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01712 345678"
                disabled={busy}
              />
            </FormField>

            <FormField
              id="register-password"
              label="Password"
              description="At least 8 characters with a letter and a number."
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

          <ul className="space-y-2 rounded-xl bg-muted/60 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
            {(accountType === "operator" ? OPERATOR_BENEFITS : BENEFITS).map((benefit) => (
              <li key={benefit.text} className="flex items-start gap-2">
                <benefit.icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <span>{benefit.text}</span>
              </li>
            ))}
          </ul>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={isSubmitting}
            disabled={busy}
          >
            Create account
            {!isSubmitting ? (
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            ) : null}
          </Button>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Customer accounts are for households and businesses. Operator accounts
            are for collectors who manage assigned pickups and recycling. Admin
            accounts are provisioned separately.
          </p>
        </form>
      </div>
    </AuthCard>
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
