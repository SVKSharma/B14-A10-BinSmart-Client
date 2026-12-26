"use client";

import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  adminOperatorCreateFormSchema,
  adminOperatorEditFormSchema,
  buildOperatorCreatePayload,
  buildOperatorUpdatePayload,
  EMPTY_OPERATOR_CREATE_VALUES,
  toOperatorEditFormValues,
  type AdminOperator,
  type AdminOperatorCreateFormValues,
  type AdminOperatorEditFormValues,
  type AdminOperatorDetail,
} from "@/lib/admin-operators";
import type { UploadedImage } from "@/lib/uploads";
import {
  useCreateAdminOperator,
  useUpdateAdminOperator,
} from "@/hooks/use-admin-operators";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";

export type OperatorFormMode = "create" | "edit";

interface OperatorFormDialogProps {
  open: boolean;
  mode: OperatorFormMode;
  /** Required in edit mode: the saved operator to prefill from. */
  operator?: AdminOperator;
  onClose: () => void;
  onSaved?: (operator: AdminOperatorDetail, mode: OperatorFormMode) => void;
}

interface OperatorFormContentProps {
  onClose: () => void;
  onSaved?: (operator: AdminOperatorDetail, mode: OperatorFormMode) => void;
}

/**
 * Create/edit dialog for one operator account. The content mounts fresh on
 * each open so drafts and pending uploads never leak between operators.
 * Create collects name, email, phone, a temporary password and an optional
 * admin-owned `operator-profile` upload; edit only allows name, phone and the
 * profile photo. Email, role, password and status are never sent by edit.
 */
export function OperatorFormDialog({
  open,
  mode,
  operator,
  onClose,
  onSaved,
}: OperatorFormDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="operator-form-dialog"
            data-mode={mode}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,860px)] w-[min(95vw,700px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            {mode === "edit" && operator ? (
              <EditOperatorContent
                operator={operator}
                onClose={onClose}
                onSaved={onSaved}
              />
            ) : (
              <CreateOperatorContent onClose={onClose} onSaved={onSaved} />
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function DialogHeader({
  eyebrow,
  title,
  subtitle,
  pending,
  closeLabel,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  pending: boolean;
  closeLabel: string;
}) {
  return (
    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
      <div className="min-w-0">
        <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
          {eyebrow}
        </p>
        <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
          {title}
        </Dialog.Title>
        <Dialog.Description className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {subtitle}
        </Dialog.Description>
      </div>
      <Dialog.Close
        aria-label={closeLabel}
        disabled={pending}
        className={cn(
          buttonVariants({ variant: "outline", size: "icon-sm" }),
          "shrink-0 rounded-full",
        )}
      >
        <XIcon aria-hidden="true" />
      </Dialog.Close>
    </div>
  );
}

function mapCreateFieldErrors(
  caught: ApiError,
  setError: (path: "name" | "email" | "phone" | "temporaryPassword", error: { type: string; message: string }) => void,
  setImageError: (message: string) => void,
): boolean {
  let mapped = false;
  for (const field of caught.fields) {
    const root = field.path.split(".")[0];
    if (
      root === "name" ||
      root === "email" ||
      root === "phone" ||
      root === "temporaryPassword"
    ) {
      setError(root, { type: "server", message: field.message });
      mapped = true;
    } else if (root === "imageUploadId") {
      setImageError(field.message);
      mapped = true;
    }
  }
  if (!mapped && caught.code === "EMAIL_TAKEN") {
    setError("email", { type: "server", message: caught.message });
    mapped = true;
  }
  if (
    !mapped &&
    (caught.code === "UPLOAD_NOT_FOUND" ||
      caught.code === "UPLOAD_ALREADY_ATTACHED")
  ) {
    setImageError(caught.message);
    mapped = true;
  }
  return mapped;
}

function CreateOperatorContent({ onClose, onSaved }: OperatorFormContentProps) {
  const generatedId = useId();
  const formId = `operator-create-form-${generatedId}`;
  const [uploaded, setUploaded] = useState<UploadedImage | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const createMutation = useCreateAdminOperator();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AdminOperatorCreateFormValues>({
    resolver: zodResolver(adminOperatorCreateFormSchema),
    defaultValues: EMPTY_OPERATOR_CREATE_VALUES,
    mode: "onTouched",
  });

  const pending = isSubmitting || createMutation.isPending;

  function handleImageChange(next: UploadedImage | null) {
    setUploaded(next);
    if (next) setImageError(null);
    setFormError(null);
  }

  async function onSubmit(values: AdminOperatorCreateFormValues) {
    setFormError(null);
    try {
      const payload = buildOperatorCreatePayload(values, uploaded?.id ?? null);
      const created = await createMutation.mutateAsync(payload);
      toast.success(
        `${created.name} was created. Share the temporary password securely and ask them to sign in.`,
      );
      onSaved?.(created, "create");
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (mapCreateFieldErrors(caught, setError, setImageError)) return;
        setFormError(caught.message);
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't create the operator. Please try again.",
        ),
      );
    }
  }

  return (
    <>
      <DialogHeader
        eyebrow="Operator account · new"
        title="New operator account"
        subtitle="Create a sign-in for a waste collection operator. They receive a temporary password, must replace it on first sign-in, and never get admin access."
        pending={pending}
        closeLabel="Close operator form"
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <form
          id={formId}
          data-slot="operator-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          aria-busy={pending || undefined}
          className="space-y-5"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <ImageUploader
            id="operator-image"
            purpose="operator-profile"
            variant="avatar"
            label="Profile photo (optional)"
            description="Square photos look best. JPG, PNG or WebP up to 4 MB — added only when you create the account."
            value={uploaded}
            onChange={handleImageChange}
            disabled={pending}
            error={imageError ?? undefined}
            previewAlt="New operator profile photo preview"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="operator-name"
              label="Full name"
              required
              error={errors.name?.message}
              description="Shown to admins and on requests assigned to this operator."
            >
              <Input
                {...register("name")}
                autoComplete="off"
                placeholder="e.g. Rafiqul Islam"
                disabled={pending}
              />
            </FormField>

            <FormField
              id="operator-email"
              label="Email address"
              required
              error={errors.email?.message}
              description="Used to sign in. Must not belong to any existing account."
            >
              <Input
                {...register("email")}
                type="email"
                inputMode="email"
                autoComplete="off"
                placeholder="operator@example.com"
                disabled={pending}
              />
            </FormField>

            <FormField
              id="operator-phone"
              label="Mobile number"
              required
              error={errors.phone?.message}
              description="Bangladeshi mobile, e.g. 01712345678."
            >
              <Input
                {...register("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="01712 345678"
                disabled={pending}
              />
            </FormField>

            <FormField
              id="operator-temporary-password"
              label="Temporary password"
              required
              error={errors.temporaryPassword?.message}
              description="8–128 characters with at least one letter and one number. Share it securely; it must be changed after first sign-in."
            >
              <Input
                {...register("temporaryPassword")}
                type="password"
                autoComplete="new-password"
                placeholder="e.g. BinSmart2026"
                disabled={pending}
              />
            </FormField>
          </div>
        </form>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
        <Dialog.Close
          disabled={pending}
          className={cn(buttonVariants({ variant: "outline", size: "default" }))}
        >
          Cancel
        </Dialog.Close>
        <Button
          type="submit"
          form={formId}
          loading={pending}
          disabled={pending}
          data-slot="operator-form-submit"
        >
          {pending ? "Creating…" : "Create operator"}
        </Button>
      </div>
    </>
  );
}

function EditOperatorContent({
  operator,
  onClose,
  onSaved,
}: OperatorFormContentProps & { operator: AdminOperator }) {
  const generatedId = useId();
  const formId = `operator-edit-form-${generatedId}`;
  const [uploaded, setUploaded] = useState<UploadedImage | null>(null);
  const [clearedExisting, setClearedExisting] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const updateMutation = useUpdateAdminOperator();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminOperatorEditFormValues>({
    resolver: zodResolver(adminOperatorEditFormSchema),
    defaultValues: toOperatorEditFormValues(operator),
    mode: "onTouched",
  });

  const pending = isSubmitting || updateMutation.isPending;
  const hasChanges = isDirty || uploaded !== null || clearedExisting;

  function handleImageChange(next: UploadedImage | null) {
    setUploaded(next);
    if (next) setImageError(null);
    setFormError(null);
  }

  function handleClearExisting() {
    setClearedExisting(true);
    setImageError(null);
    setFormError(null);
  }

  async function onSubmit(values: AdminOperatorEditFormValues) {
    setFormError(null);
    try {
      const payload = buildOperatorUpdatePayload(operator, values, {
        uploadedId: uploaded?.id ?? null,
        clearedExisting,
      });
      if (Object.keys(payload).length === 0) {
        onClose();
        return;
      }
      const updated = await updateMutation.mutateAsync({
        id: operator.id,
        payload,
      });
      toast.success(`${updated.name} was updated.`);
      onSaved?.(updated, "edit");
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        let mapped = false;
        for (const field of caught.fields) {
          const root = field.path.split(".")[0];
          if (root === "name" || root === "phone") {
            setError(root, { type: "server", message: field.message });
            mapped = true;
          } else if (root === "imageUploadId") {
            setImageError(field.message);
            mapped = true;
          }
        }
        if (
          !mapped &&
          (caught.code === "UPLOAD_NOT_FOUND" ||
            caught.code === "UPLOAD_ALREADY_ATTACHED")
        ) {
          setImageError(caught.message);
          mapped = true;
        }
        if (mapped) return;
        setFormError(caught.message);
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't save the operator. Please try again.",
        ),
      );
    }
  }

  return (
    <>
      <DialogHeader
        eyebrow={`Operator account · ${operator.email}`}
        title="Edit operator"
        subtitle="Update the operator's name, contact number or profile photo. Email, password and role can't be changed here."
        pending={pending}
        closeLabel="Close operator form"
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <form
          id={formId}
          data-slot="operator-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          aria-busy={pending || undefined}
          className="space-y-5"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <ImageUploader
            id="operator-image"
            purpose="operator-profile"
            variant="avatar"
            label="Profile photo"
            description="Square photos look best. JPG, PNG or WebP up to 4 MB — replacing or removing the saved photo is applied when you save."
            value={uploaded}
            onChange={handleImageChange}
            existingUrl={clearedExisting ? null : operator.image}
            onClearExisting={handleClearExisting}
            disabled={pending}
            error={imageError ?? undefined}
            previewAlt={`${operator.name} profile photo preview`}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="operator-name"
              label="Full name"
              required
              error={errors.name?.message}
            >
              <Input
                {...register("name")}
                autoComplete="off"
                disabled={pending}
              />
            </FormField>

            <FormField
              id="operator-phone"
              label="Mobile number"
              required
              error={errors.phone?.message}
              description="Bangladeshi mobile, e.g. 01712345678."
            >
              <Input
                {...register("phone")}
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder="01712 345678"
                disabled={pending}
              />
            </FormField>
          </div>

          <FormField
            id="operator-email"
            label="Email address"
            description="Email is the sign-in identity and can't be changed here."
          >
            <Input
              id="operator-email"
              type="email"
              value={operator.email}
              readOnly
              disabled
              aria-readonly="true"
            />
          </FormField>
        </form>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
        <Dialog.Close
          disabled={pending}
          className={cn(buttonVariants({ variant: "outline", size: "default" }))}
        >
          Cancel
        </Dialog.Close>
        <Button
          type="submit"
          form={formId}
          loading={pending}
          disabled={pending || !hasChanges}
          data-slot="operator-form-submit"
        >
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </>
  );
}
