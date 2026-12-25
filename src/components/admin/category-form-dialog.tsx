"use client";

import { useId, useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog } from "@base-ui/react/dialog";
import { Switch } from "@base-ui/react/switch";
import { CircleAlertIcon, PlusIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  ADMIN_CATEGORY_DESCRIPTION_MAX,
  ADMIN_CATEGORY_EXAMPLES_MAX,
  ADMIN_CATEGORY_EXAMPLE_MAX,
  ADMIN_CATEGORY_NAME_MAX,
  adminCategoryFormSchema,
  buildCategoryCreatePayload,
  buildCategoryUpdatePayload,
  toCategoryFormValues,
  type AdminCategory,
  type AdminCategoryFormValues,
} from "@/lib/admin-categories";
import type { UploadedImage } from "@/lib/uploads";
import {
  useCreateAdminCategory,
  useUpdateAdminCategory,
} from "@/hooks/use-admin-categories";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type CategoryFormMode = "create" | "edit";

interface CategoryFormDialogProps {
  open: boolean;
  mode: CategoryFormMode;
  /** Required in edit mode: the saved category to prefill from. */
  category?: AdminCategory;
  onClose: () => void;
  onSaved?: (category: AdminCategory, mode: CategoryFormMode) => void;
}

const EXAMPLE_INPUT_ID = "category-example";

function FieldErrorText({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-sm leading-snug text-foreground"
    >
      <CircleAlertIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-destructive"
      />
      <span>{message}</span>
    </p>
  );
}

/**
 * Create/edit form for one waste category. The dialog content mounts fresh on
 * each open so drafts never leak between categories. Fields validate with the
 * same rules as the server (name/description bounds, exact BDT price, 1–8
 * unique examples). The image is uploaded with purpose `category` and the
 * returned upload id is attached only when the category is saved.
 */
export function CategoryFormDialog({
  open,
  mode,
  category,
  onClose,
  onSaved,
}: CategoryFormDialogProps) {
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
            data-slot="category-form-dialog"
            data-mode={mode}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,880px)] w-[min(95vw,760px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <CategoryFormContent
              mode={mode}
              category={category}
              onClose={onClose}
              onSaved={onSaved}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function CategoryFormContent({
  mode,
  category,
  onClose,
  onSaved,
}: {
  mode: CategoryFormMode;
  category?: AdminCategory;
  onClose: () => void;
  onSaved?: (category: AdminCategory, mode: CategoryFormMode) => void;
}) {
  const isEdit = mode === "edit" && Boolean(category);
  const initial = category;
  const generatedId = useId();
  const exampleFieldId = `${EXAMPLE_INPUT_ID}-${generatedId}`;
  const activeLabelId = `category-active-label-${generatedId}`;
  const activeHintId = `category-active-hint-${generatedId}`;

  const [uploaded, setUploaded] = useState<UploadedImage | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<AdminCategoryFormValues>({
    resolver: zodResolver(adminCategoryFormSchema),
    defaultValues: toCategoryFormValues(initial),
    mode: "onTouched",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "acceptedExamples",
  });

  const descriptionValue = useWatch({ control, name: "description" }) ?? "";
  const examplesValue = useWatch({ control, name: "acceptedExamples" }) ?? [];
  const activeValue = useWatch({ control, name: "active" });

  const pending = isSubmitting || createMutation.isPending || updateMutation.isPending;
  const hasChanges = isEdit ? isDirty || uploaded !== null : true;

  function handleImageChange(next: UploadedImage | null) {
    setUploaded(next);
    if (next) setImageError(null);
    setFormError(null);
  }

  function mapServerFields(caught: ApiError): boolean {
    let mapped = false;
    for (const field of caught.fields) {
      const [root, second] = field.path.split(".");
      if (root === "name" || root === "description" || root === "pricePerKg") {
        setError(root, { type: "server", message: field.message });
        mapped = true;
      } else if (root === "imageUploadId") {
        setImageError(field.message);
        mapped = true;
      } else if (root === "acceptedExamples") {
        const index = Number(second);
        if (Number.isInteger(index) && index >= 0 && second !== undefined) {
          setError(`acceptedExamples.${index}.value`, {
            type: "server",
            message: field.message,
          });
        } else {
          setError("acceptedExamples", { type: "server", message: field.message });
        }
        mapped = true;
      }
    }
    return mapped;
  }

  async function onSubmit(values: AdminCategoryFormValues, invalidFields = false) {
    setFormError(null);

    if (!isEdit && !uploaded) {
      setImageError("Category image is required.");
      if (invalidFields) return;
    }
    if (!isEdit && !uploaded) return;

    try {
      if (isEdit && initial) {
        const payload = buildCategoryUpdatePayload(
          initial,
          values,
          uploaded?.id ?? null,
        );
        if (Object.keys(payload).length === 0) {
          onClose();
          return;
        }
        const updated = await updateMutation.mutateAsync({
          id: initial.id,
          payload,
        });
        toast.success(`${updated.name} was updated.`);
        onSaved?.(updated, "edit");
        onClose();
        return;
      }

      if (!uploaded) return;
      const payload = buildCategoryCreatePayload(values, uploaded.id);
      const created = await createMutation.mutateAsync(payload);
      toast.success(`${created.name} was added to the catalog.`);
      onSaved?.(created, "create");
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError) {
        if (mapServerFields(caught)) return;
        setFormError(caught.message);
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          isEdit
            ? "We couldn't save your changes. Please try again."
            : "We couldn't create the category. Please try again.",
        ),
      );
    }
  }

  const title = isEdit ? "Edit category" : "New waste category";
  const subtitle = isEdit
    ? "Update pricing, accepted examples, visibility or the illustration. The public slug stays the same after a rename."
    : "Add a recyclable stream with its price per kg, accepted examples and illustration. It appears on the public site only while active.";
  const arrayErrors = errors.acceptedExamples as
    | { message?: string; root?: { message?: string } }
    | undefined;
  const acceptedExamplesMessage =
    arrayErrors?.root?.message ?? arrayErrors?.message;

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            {isEdit ? `Catalog record · ${category?.slug ?? ""}` : "Catalog record · new"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
            {title}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {subtitle}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close category form"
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
          id="category-form"
          data-slot="category-form"
          noValidate
          onSubmit={handleSubmit(
            (values) => onSubmit(values),
            () => {
              if (!isEdit && !uploaded) setImageError("Category image is required.");
            },
          )}
          aria-busy={pending || undefined}
          className="space-y-5"
        >
          {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

          <ImageUploader
            id="category-image"
            purpose="category"
            label="Category image"
            description="Landscape images look best. JPG, PNG or WebP up to 4 MB — larger photos are optimised automatically."
            value={uploaded}
            onChange={handleImageChange}
            existingUrl={isEdit ? (category?.image.url ?? null) : null}
            required
            disabled={pending}
            error={imageError ?? undefined}
            previewAlt={
              isEdit && category
                ? `${category.name} category image preview`
                : "Category image preview"
            }
          />

          <div className="grid gap-4 sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <FormField
              id="category-name"
              label="Category name"
              required
              error={errors.name?.message}
              description={`Shown on the website and in pickup requests. Up to ${ADMIN_CATEGORY_NAME_MAX} characters.`}
            >
              <Input
                {...register("name")}
                maxLength={ADMIN_CATEGORY_NAME_MAX}
                autoComplete="off"
                placeholder="e.g. Plastic"
                disabled={pending}
              />
            </FormField>

            <FormField
              id="category-price"
              label="Price per kg (৳)"
              required
              error={errors.pricePerKg?.message}
              description="Bangladeshi taka, up to 2 decimals. Applied to verified weight."
            >
              <Input
                {...register("pricePerKg")}
                inputMode="decimal"
                autoComplete="off"
                placeholder="25.00"
                className="metric"
                disabled={pending}
              />
            </FormField>
          </div>

          <Controller
            control={control}
            name="active"
            render={({ field }) => (
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-muted/45 p-4 ring-1 ring-foreground/10">
                <div className="min-w-0 space-y-1">
                  <p id={activeLabelId} className="text-sm font-medium text-foreground">
                    Active in the public catalog
                  </p>
                  <p
                    id={activeHintId}
                    className="text-xs leading-relaxed text-muted-foreground"
                  >
                    {activeValue
                      ? "Customers can discover this category and add it to new pickup requests."
                      : "Hidden from the public site and new pickup requests. Existing requests keep their saved category details."}
                  </p>
                </div>
                <Switch.Root
                  data-slot="category-active-switch"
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
            id="category-description"
            label="Description"
            required
            error={errors.description?.message}
            description={`Explain what belongs in this stream and how it is handled. ${descriptionValue.length} / ${ADMIN_CATEGORY_DESCRIPTION_MAX} characters.`}
          >
            <Textarea
              {...register("description")}
              maxLength={ADMIN_CATEGORY_DESCRIPTION_MAX}
              rows={4}
              placeholder="Bottles, jugs, tubs and clean plastic packaging collected for sorting and remoulding."
              disabled={pending}
            />
          </FormField>

          <fieldset
            data-slot="category-examples"
            className="space-y-2.5"
            aria-describedby={`${exampleFieldId}-hint`}
          >
            <legend className="text-sm leading-none font-medium text-foreground">
              Accepted waste examples
              <span className="text-destructive" aria-hidden="true">
                {" "}
                *
              </span>
            </legend>
            <p
              id={`${exampleFieldId}-hint`}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              List 1 to {ADMIN_CATEGORY_EXAMPLES_MAX} recognisable items customers can
              sort before pickup. Each up to {ADMIN_CATEGORY_EXAMPLE_MAX} characters.{" "}
              <span className="metric">
                {examplesValue.length} / {ADMIN_CATEGORY_EXAMPLES_MAX}
              </span>
            </p>

            <ul className="space-y-2">
              {fields.map((field, index) => {
                const exampleError = errors.acceptedExamples?.[index]?.value?.message;
                const inputId = `${exampleFieldId}-${index}`;
                const errorId = exampleError ? `${inputId}-error` : undefined;
                const removeDisabled = pending || fields.length <= 1;
                return (
                  <li key={field.id} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="metric mt-2.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <Input
                        {...register(`acceptedExamples.${index}.value`)}
                        id={inputId}
                        maxLength={ADMIN_CATEGORY_EXAMPLE_MAX}
                        autoComplete="off"
                        placeholder={
                          index === 0 ? "e.g. PET water bottles" : "Add another example"
                        }
                        disabled={pending}
                        aria-label={`Accepted example ${index + 1}`}
                        aria-invalid={exampleError ? true : undefined}
                        aria-describedby={errorId}
                      />
                      {exampleError ? (
                        <FieldErrorText id={errorId ?? inputId} message={exampleError} />
                      ) : null}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove accepted example ${index + 1}`}
                      disabled={removeDisabled}
                      onClick={() => remove(index)}
                      className="mt-1 shrink-0 text-muted-foreground"
                    >
                      <Trash2Icon aria-hidden="true" />
                    </Button>
                  </li>
                );
              })}
            </ul>

            {acceptedExamplesMessage ? (
              <FieldErrorText
                id={`${exampleFieldId}-error`}
                message={acceptedExamplesMessage}
              />
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending || fields.length >= ADMIN_CATEGORY_EXAMPLES_MAX}
                onClick={() => append({ value: "" })}
              >
                <PlusIcon aria-hidden="true" />
                Add example
              </Button>
              {fields.length >= ADMIN_CATEGORY_EXAMPLES_MAX ? (
                <span className="text-xs text-muted-foreground">
                  Reached the limit of {ADMIN_CATEGORY_EXAMPLES_MAX} examples.
                </span>
              ) : null}
            </div>
          </fieldset>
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
          form="category-form"
          loading={pending}
          disabled={pending || !hasChanges}
          data-slot="category-form-submit"
        >
          {pending
            ? isEdit
              ? "Saving…"
              : "Creating…"
            : isEdit
              ? "Save changes"
              : "Create category"}
        </Button>
      </div>
    </>
  );
}
