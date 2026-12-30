"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CircleCheckIcon,
  KeyRoundIcon,
  MailIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, apiFetchData, getApiErrorMessage } from "@/lib/api";
import { toFriendlyApiError } from "@/lib/auth-error-messages";
import { ROLE_LABELS, type MeUser, type UserRole } from "@/lib/auth-types";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  PHONE_INVALID_MESSAGE,
  PHONE_REQUIRED_MESSAGE,
  normalizeName,
  normalizePhone,
  profileSchema,
  type ProfileFormValues,
} from "@/lib/validation";
import type { UploadedImage } from "@/lib/uploads";
import { PageHeader } from "@/components/dashboard/page-header";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleIcon } from "@/components/auth/google-icon";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";

interface ProfilePatchPayload {
  name: string;
  phone?: string;
  imageUploadId?: string | null;
}

function phoneHelp(role: UserRole): string {
  if (role === "customer") {
    return "Bangladeshi mobile, e.g. 01712345678 or +880 1712-345678. Used to coordinate pickups.";
  }
  return "Bangladeshi mobile, e.g. 01712345678. Optional for staff — leave blank to keep the number on file.";
}

/**
 * Shared self-profile editor used by `/dashboard/profile`, `/operator/profile`
 * and `/admin/profile`. Email is read-only and role is never sent: the server
 * accepts only `name`, `phone` and an owned `profile` upload id (or null to
 * clear the photo), then returns the authoritative `/api/me` payload which is
 * pushed into `AuthProvider` so the shell, avatar and overview update at once.
 */
function ProfileEditorContent({ user }: { user: MeUser }) {
  const { setUser } = useAuth();
  const role = user.role;
  const config = getRoleNavConfig(role);
  const accent = ACCENT_STYLES[config.accent];
  const phoneRequired = role === "customer";

  const [uploaded, setUploaded] = useState<UploadedImage | null>(null);
  const [imageCleared, setImageCleared] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const schema = useMemo(() => profileSchema(phoneRequired), [phoneRequired]);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
    },
    mode: "onTouched",
  });

  const hasChanges = isDirty || uploaded !== null || imageCleared;

  function clearSuccess() {
    setSuccessMessage((current) => (current ? null : current));
  }

  function handleImageChange(next: UploadedImage | null) {
    setUploaded(next);
    clearSuccess();
  }

  function handleClearExisting() {
    setImageCleared(true);
    setUploaded(null);
    clearSuccess();
  }

  function handleDiscard() {
    // Keep the registered field refs alive so RHF can update the inputs even
    // when React Compiler memoises the render between resets.
    reset({ name: user.name, phone: user.phone ?? "" }, { keepFieldsRef: true });
    setUploaded(null);
    setImageCleared(false);
    setFormError(null);
    setSuccessMessage(null);
  }

  async function onSubmit(values: ProfileFormValues) {
    setFormError(null);
    setSuccessMessage(null);

    const name = normalizeName(values.name) ?? values.name.trim();
    const phone = normalizePhone(values.phone);
    if (!phone && values.phone.trim().length > 0) {
      setError("phone", { type: "server", message: PHONE_INVALID_MESSAGE });
      return;
    }
    if (!phone && phoneRequired) {
      setError("phone", { type: "server", message: PHONE_REQUIRED_MESSAGE });
      return;
    }

    const payload: ProfilePatchPayload = { name };
    if (phone) payload.phone = phone;
    if (uploaded) {
      payload.imageUploadId = uploaded.id;
    } else if (imageCleared && user.image) {
      payload.imageUploadId = null;
    }

    let updated: MeUser;
    try {
      updated = await apiFetchData<MeUser>("/api/me", {
        method: "PATCH",
        body: payload,
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        let mappedFieldError = false;
        for (const field of caught.fields) {
          const key = field.path.split(".").pop();
          if (key === "name" || key === "phone") {
            setError(key, { type: "server", message: field.message });
            mappedFieldError = true;
          }
        }
        if (caught.status === 422 && mappedFieldError) return;
        setFormError(
          toFriendlyApiError(
            caught,
            "We couldn't save your profile. Please try again.",
          ).message,
        );
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't save your profile. Please try again.",
        ),
      );
      return;
    }

    setUser(updated);
    setUploaded(null);
    setImageCleared(false);
    reset(
      { name: updated.name, phone: updated.phone ?? "" },
      { keepFieldsRef: true },
    );
    setSuccessMessage("Your profile changes are saved.");
    toast.success("Profile updated.");
  }

  return (
    <div data-slot="profile-editor" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {config.workspaceLabel}
          </span>
        }
        title="Your profile, kept current."
        description="Update your contact details and profile photo so pickup coordination always reaches the right person."
      />

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl font-semibold tracking-[-0.025em]">
              Personal details
            </CardTitle>
            <CardDescription>
              {role === "customer"
                ? "Your name and mobile number help collectors find you and confirm pickup windows."
                : "Your name and contact number appear on the collections you manage."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              data-slot="profile-form"
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-5"
              aria-busy={isSubmitting || undefined}
            >
              {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
              {successMessage ? (
                <FormAlert tone="success">{successMessage}</FormAlert>
              ) : null}

              <ImageUploader
                id="profile-image"
                purpose="profile"
                variant="avatar"
                label="Profile photo"
                description="Square photos look best. JPG, PNG or WebP up to 4 MB."
                value={uploaded}
                onChange={handleImageChange}
                existingUrl={imageCleared ? null : user.image}
                onClearExisting={handleClearExisting}
                disabled={isSubmitting}
                previewAlt={`${user.name} profile photo preview`}
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  id="profile-name"
                  label="Full name"
                  error={errors.name?.message}
                  required
                >
                  <Input
                    {...register("name", { onChange: clearSuccess })}
                    type="text"
                    autoComplete="name"
                    placeholder="Ayesha Rahman"
                    disabled={isSubmitting}
                  />
                </FormField>

                <FormField
                  id="profile-phone"
                  label="Mobile number"
                  description={phoneHelp(role)}
                  error={errors.phone?.message}
                  required={phoneRequired}
                >
                  <Input
                    {...register("phone", { onChange: clearSuccess })}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+880"
                    disabled={isSubmitting}
                  />
                </FormField>
              </div>

              <FormField
                id="profile-email"
                label="Email address"
                description="Email is used to sign in and can't be changed here."
              >
                <Input
                  type="email"
                  value={user.email}
                  readOnly
                  autoComplete="email"
                  className="bg-muted/60 text-muted-foreground focus-visible:border-input focus-visible:ring-0"
                />
              </FormField>

              <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleDiscard}
                  disabled={isSubmitting || !hasChanges}
                >
                  Discard changes
                </Button>
                <Button
                  type="submit"
                  loading={isSubmitting}
                  disabled={!hasChanges}
                >
                  Save changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card data-slot="profile-account-card">
          <CardHeader>
            <CardTitle className="font-display text-xl font-semibold tracking-[-0.025em]">
              Account
            </CardTitle>
            <CardDescription>
              Your sign-in identity and role are managed by Bin Smart.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-xs text-muted-foreground">Role</p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase",
                  accent.chip,
                )}
              >
                <ShieldCheckIcon aria-hidden="true" className="size-3.5" />
                {ROLE_LABELS[role]}
              </span>
            </div>

            <div className="rounded-xl bg-muted/60 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <MailIcon aria-hidden="true" className="size-3.5" />
                Sign-in email
              </p>
              <p className="mt-1 text-sm font-medium break-all text-foreground">
                {user.email}
              </p>
            </div>

            <div className="rounded-xl bg-muted/60 px-3.5 py-3">
              <p className="text-xs text-muted-foreground">Sign-in method</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
                {user.hasPassword ? (
                  <>
                    <KeyRoundIcon aria-hidden="true" className="size-3.5" />
                    Email and password
                  </>
                ) : (
                  <>
                    <GoogleIcon aria-hidden="true" className="size-3.5" />
                    Google
                  </>
                )}
              </p>
            </div>

            <div className="rounded-xl bg-muted/60 px-3.5 py-3">
              <p className="text-xs text-muted-foreground">Account status</p>
              <div className="mt-1.5">
                <StatusBadge
                  tone="success"
                  icon={<CircleCheckIcon aria-hidden="true" />}
                >
                  {role === "customer"
                    ? user.onboardingComplete
                      ? "Profile complete"
                      : "Profile incomplete"
                    : "Active"}
                </StatusBadge>
              </div>
            </div>

            {user.hasPassword ? (
              <div className="flex flex-col gap-2.5 border-t border-border/70 pt-4">
                <p className="text-xs leading-relaxed font-medium text-muted-foreground">
                  Need a new password? Change it from the secure password page.
                </p>
                <Button
                  variant="outline"
                  className="w-full"
                  nativeButton={false}
                  render={<Link href="/change-password" />}
                >
                  <KeyRoundIcon aria-hidden="true" />
                  Change password
                </Button>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 border-t border-border/70 pt-4">
                <GoogleIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <p className="text-xs leading-relaxed font-medium text-muted-foreground">
                  You sign in with Google, so this account doesn&apos;t have a
                  Bin Smart password. Manage your password from your Google
                  Account.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function ProfileEditor() {
  const { user } = useAuth();
  if (!user) return null;
  return <ProfileEditorContent user={user} />;
}
