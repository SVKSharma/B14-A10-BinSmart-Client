"use client";

import { useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { Switch } from "@base-ui/react/switch";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  buildLocationCreatePayload,
  buildLocationUpdatePayload,
  createLocationFormSchema,
  toLocationFormValues,
  type AdminLocation,
  type AdminLocationFormValues,
  type LocationKindConfig,
} from "@/lib/admin-locations";
import {
  useCreateAdminLocation,
  useUpdateAdminLocation,
} from "@/hooks/use-admin-locations";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type LocationFormMode = "create" | "edit";

interface LocationFormDialogProps {
  open: boolean;
  mode: LocationFormMode;
  config: LocationKindConfig;
  location?: AdminLocation;
  onClose: () => void;
  onSaved?: (location: AdminLocation, mode: LocationFormMode) => void;
}

/**
 * Create/edit dialog for one service area or recycling centre. Content mounts
 * fresh per open so drafts never leak between records. Validation mirrors the
 * server; duplicate name/place conflicts map back onto the fields.
 */
export function LocationFormDialog({
  open,
  mode,
  config,
  location,
  onClose,
  onSaved,
}: LocationFormDialogProps) {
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
            data-slot="location-form-dialog"
            data-mode={mode}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,860px)] w-[min(95vw,680px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <LocationFormContent
              mode={mode}
              config={config}
              location={location}
              onClose={onClose}
              onSaved={onSaved}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function LocationFormContent({
  mode,
  config,
  location,
  onClose,
  onSaved,
}: {
  mode: LocationFormMode;
  config: LocationKindConfig;
  location?: AdminLocation;
  onClose: () => void;
  onSaved?: (location: AdminLocation, mode: LocationFormMode) => void;
}) {
  const isEdit = mode === "edit" && Boolean(location);
  const generatedId = useId();
  const activeLabelId = `location-active-label-${generatedId}`;
  const activeHintId = `location-active-hint-${generatedId}`;
  const [formError, setFormError] = useState<string | null>(null);

  const createMutation = useCreateAdminLocation(config);
  const updateMutation = useUpdateAdminLocation(config);
  const schema = createLocationFormSchema(config);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminLocationFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toLocationFormValues(location, config),
    mode: "onTouched",
  });

  const activeValue = useWatch({ control, name: "active" });
  const descriptionValue = useWatch({ control, name: "description" }) ?? "";
  const pending = isSubmitting || createMutation.isPending || updateMutation.isPending;
  const hasChanges = isEdit ? isDirty : true;

  async function onSubmit(values: AdminLocationFormValues) {
    setFormError(null);
    try {
      if (isEdit && location) {
        const payload = buildLocationUpdatePayload(config, location, values);
        if (Object.keys(payload).length === 0) {
          onClose();
          return;
        }
        const updated = await updateMutation.mutateAsync({
          id: location.id,
          payload,
        });
        toast.success(`${updated.name} was updated.`);
        onSaved?.(updated, "edit");
        onClose();
        return;
      }
      const created = await createMutation.mutateAsync(
        buildLocationCreatePayload(config, values),
      );
      toast.success(`${created.name} was added.`);
      onSaved?.(created, "create");
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (caught.code === "CONFLICT") {
          setError("name", { type: "server", message: caught.message });
          setError("place", { type: "server", message: "Change the name or location to avoid a duplicate." });
          return;
        }
        let mapped = false;
        for (const field of caught.fields) {
          if (field.path === "name" || field.path === "description") {
            setError(field.path, { type: "server", message: field.message });
            mapped = true;
          } else if (field.path === config.placeField) {
            setError("place", { type: "server", message: field.message });
            mapped = true;
          }
        }
        if (mapped) return;
        setFormError(caught.message);
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          isEdit
            ? "We couldn't save your changes. Please try again."
            : `We couldn't create this ${config.singular}. Please try again.`,
        ),
      );
    }
  }

  const title = isEdit ? `Edit ${config.singular}` : `New ${config.singular}`;
  const subtitle = isEdit
    ? `Update how this ${config.singular} appears to customers and operators.`
    : `Add a ${config.singular} with its ${config.placeLabel.toLowerCase()}, short description and availability.`;
  const activeCopy = config.kind === "areas"
    ? "Customers can only choose active service areas when requesting a pickup."
    : "Active facilities can be selected when processing collected requests.";

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            {isEdit ? `Location record · ${location?.id.slice(-6) ?? ""}` : "Location record · new"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
            {title}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label={`Close ${config.singular} form`}
          disabled={pending}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "shrink-0 rounded-full",
          )}
        >
          <XIcon aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        <form
          id="location-form"
          data-slot="location-form"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          aria-busy={pending || undefined}
          className="space-y-5"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <FormField
            id="location-name"
            label={`${config.Singular} name`}
            required
            error={errors.name?.message}
            description={`Shown to customers and admins. Up to ${config.nameMax} characters.`}
          >
            <Input
              {...register("name")}
              maxLength={config.nameMax}
              autoComplete="off"
              placeholder={config.namePlaceholder}
              disabled={pending}
            />
          </FormField>

          <FormField
            id="location-place"
            label={config.placeLabel}
            required
            error={errors.place?.message}
            description={config.placeDescription}
          >
            <Input
              {...register("place")}
              maxLength={config.placeMax}
              autoComplete="off"
              placeholder={config.placePlaceholder}
              disabled={pending}
            />
          </FormField>

          <Controller
            control={control}
            name="active"
            render={({ field }) => (
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-muted/45 p-4 ring-1 ring-foreground/10">
                <div className="min-w-0 space-y-1">
                  <p id={activeLabelId} className="text-sm font-medium text-foreground">
                    Active availability
                  </p>
                  <p
                    id={activeHintId}
                    className="text-xs leading-relaxed text-muted-foreground"
                  >
                    {activeValue
                      ? activeCopy
                      : "Hidden from new selections. Existing collection requests keep their saved details."}
                  </p>
                </div>
                <Switch.Root
                  data-slot="location-active-switch"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked)}
                  disabled={pending}
                  aria-labelledby={activeLabelId}
                  aria-describedby={activeHintId}
                  className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full bg-muted p-0.5 ring-1 ring-foreground/15 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card data-disabled:cursor-not-allowed data-disabled:opacity-60 data-checked:bg-primary"
                >
                  <Switch.Thumb className="block size-5 rounded-full bg-card shadow-sm ring-1 ring-foreground/10 transition-transform duration-200 data-checked:translate-x-5 motion-reduce:transition-none" />
                </Switch.Root>
              </div>
            )}
          />

          <FormField
            id="location-description"
            label="Short description"
            required
            error={errors.description?.message}
            description={`Explain what this ${config.singular} covers or handles. ${descriptionValue.length} / ${config.descriptionMax} characters.`}
          >
            <Textarea
              {...register("description")}
              maxLength={config.descriptionMax}
              rows={4}
              placeholder={config.descriptionPlaceholder}
              disabled={pending}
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
          form="location-form"
          loading={pending}
          disabled={pending || !hasChanges}
          data-slot="location-form-submit"
        >
          {pending
            ? isEdit
              ? "Saving…"
              : "Creating…"
            : isEdit
              ? "Save changes"
              : `Create ${config.singular}`}
        </Button>
      </div>
    </>
  );
}
