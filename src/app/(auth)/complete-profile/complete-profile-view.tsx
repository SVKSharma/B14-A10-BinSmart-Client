"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRightIcon, LogOutIcon, PhoneIcon } from "lucide-react";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, apiFetchData, getApiErrorMessage } from "@/lib/api";
import { toFriendlyApiError } from "@/lib/auth-error-messages";
import {
  getSafeNextPath,
  resolvePostAuthDestination,
  withNextParam,
} from "@/lib/auth-routes";
import type { MeUser } from "@/lib/auth-types";
import {
  completeProfileSchema,
  normalizePhone,
  type CompleteProfileValues,
} from "@/lib/validation";
import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

function CompleteProfileForm({ nextParam }: { nextParam: string | null }) {
  const router = useRouter();
  const { user, setUser, signOut } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CompleteProfileValues>({
    resolver: zodResolver(completeProfileSchema),
    defaultValues: {
      name: user?.name ?? "",
      phone: user?.phone ?? "",
    },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  async function onSubmit(values: CompleteProfileValues) {
    setFormError(null);
    const phone = normalizePhone(values.phone);
    if (!phone) {
      setError("phone", { type: "server", message: "Enter a valid mobile number." });
      return;
    }

    let updated: MeUser;
    try {
      updated = await apiFetchData<MeUser>("/api/me/complete-profile", {
        method: "POST",
        body: { phone, name: values.name.trim() },
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        for (const field of caught.fields) {
          const key = field.path.split(".").pop();
          if (key === "phone" || key === "name") {
            setError(key, { type: "server", message: field.message });
          }
        }
        if (caught.status === 403 && caught.code === "PASSWORD_CHANGE_REQUIRED") {
          router.replace(withNextParam("/change-password", nextParam));
          return;
        }
        const friendly = toFriendlyApiError(caught);
        setFormError(friendly.message);
        return;
      }
      setFormError(
        getApiErrorMessage(caught, "We couldn't save your profile. Please try again."),
      );
      return;
    }

    setUser(updated);
    router.replace(resolvePostAuthDestination(updated, nextParam));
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

  return (
    <AuthCard
      eyebrow="One last field note"
      title="Add your mobile number."
      description="We use your number only to coordinate pickups and confirm collection windows. It isn't your login and it doesn't have to be unique."
      footer={
        <button
          type="button"
          onClick={() => void onSignOut()}
          disabled={signingOut || isSubmitting}
          className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline disabled:opacity-60"
        >
          <LogOutIcon aria-hidden="true" className="size-3.5" />
          {signingOut ? "Signing out…" : "Use a different account"}
        </button>
      }
    >
      <div className="space-y-4">
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent px-3.5 py-3 text-sm leading-relaxed text-foreground">
          <PhoneIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            Signed in as{" "}
            <span className="font-medium">{user?.email ?? "your account"}</span>. Add
            a Bangladeshi mobile number to unlock pickup requests.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          aria-busy={isSubmitting || undefined}
        >
          <FormField
            id="complete-name"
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
              disabled={isSubmitting}
            />
          </FormField>

          <FormField
            id="complete-phone"
            label="Mobile number"
            description="Bangladeshi mobile, e.g. 01712345678 or +880 1712-345678."
            error={errors.phone?.message}
            required
          >
            <Input
              {...register("phone")}
              className="auth-input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+880"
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
            Save and continue
            {!isSubmitting ? (
              <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
            ) : null}
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}

export function CompleteProfileView() {
  const searchParams = useSearchParams();
  const nextParam = getSafeNextPath(searchParams.get("next"));

  return <CompleteProfileForm nextParam={nextParam} />;
}
