"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Controller,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type FieldPath,
  type UseFormRegister,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  HomeIcon,
  InfoIcon,
  MapPinIcon,
  PackageSearchIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  SparklesIcon,
  TruckIcon,
  WalletIcon,
} from "lucide-react";
import { cn } from "cn";
import {
  ApiError,
  getApiErrorMessage,
} from "@/lib/api";
import {
  PICKUP_TIME_SLOT_OPTIONS,
  REQUEST_ADDRESS_MAX,
  REQUEST_INSTRUCTIONS_MAX,
  REQUEST_ITEM_DESCRIPTION_MAX,
  REQUEST_MAX_ITEMS,
  buildCustomerRequestCreatePayload,
  createEmptyPickupWizardValues,
  createEmptyQuantityEntry,
  dhakaDateString,
  estimateLineFeePoisha,
  mapCustomerRequestCreateError,
  parseWeightKgToGrams,
  pickupCategoriesStepSchema,
  pickupDetailsStepSchema,
  pickupQuantitiesStepSchema,
  pickupTimeSlotLabel,
  pickupWizardFormSchema,
  type CustomerRequestCreatePayload,
  type CustomerRequestDetail,
  type PickupWizardFormValues,
} from "@/lib/customer-requests";
import {
  formatDhakaDate,
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import type { PublicArea, PublicCategory } from "@/lib/public-types";
import type { UploadedImage } from "@/lib/uploads";
import {
  useCreateCustomerRequest,
  usePickupCatalog,
} from "@/hooks/use-pickup-catalog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FormField } from "@/components/ui/form-field";
import { FormAlert } from "@/components/auth/form-alert";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type WizardStep = 1 | 2 | 3 | 4 | 5;
type FormStep = 1 | 2 | 3 | 4;

const STEP_META: ReadonlyArray<{ step: WizardStep; label: string }> = [
  { step: 1, label: "Categories" },
  { step: 2, label: "Quantities" },
  { step: 3, label: "Pickup" },
  { step: 4, label: "Review" },
  { step: 5, label: "Submitted" },
];

const STEP_HEADINGS: Record<
  FormStep,
  { eyebrow: string; title: string; description: string }
> = {
  1: {
    eyebrow: "Step 1 · Categories",
    title: "What are you handing over?",
    description:
      "Choose one or more active waste categories. You can combine up to 20 materials in a single pickup request.",
  },
  2: {
    eyebrow: "Step 2 · Quantities",
    title: "How much of each material?",
    description:
      "Give a rough weight in kilograms for each selected category. Add an optional description and photo to help the operator.",
  },
  3: {
    eyebrow: "Step 3 · Pickup",
    title: "Where and when should we collect?",
    description:
      "Pick an active service area, add your address and choose a preferred date and time slot. Admin confirms the final schedule.",
  },
  4: {
    eyebrow: "Step 4 · Review",
    title: "Check your request before submitting",
    description:
      "Confirm categories, estimated weights, current unit prices, estimated fee and pickup details. Nothing is charged yet.",
  },
};

function scrollToWizardTop(): void {
  if (typeof window === "undefined") return;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

function WizardStepper({ step }: { step: WizardStep }) {
  return (
    <nav aria-label="Pickup request progress" data-slot="pickup-stepper">
      <ol className="grid grid-cols-5 gap-1.5 sm:gap-3">
        {STEP_META.map((item) => {
          const current = step === item.step;
          const done = step > item.step;
          return (
            <li
              key={item.step}
              aria-current={current ? "step" : undefined}
              className="flex min-w-0 flex-col items-center gap-1.5 text-center"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors sm:size-9 sm:text-sm",
                  current
                    ? "border-primary bg-primary text-primary-foreground"
                    : done
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-muted/50 text-muted-foreground",
                )}
              >
                {done ? <CheckIcon className="size-3.5 sm:size-4" /> : item.step}
              </span>
              <span
                className={cn(
                  "text-[11px] leading-tight font-medium sm:text-xs",
                  current ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}

function AreaSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cn(
          "h-11 w-full cursor-pointer appearance-none rounded-xl border border-input bg-card py-2 pr-10 pl-3.5 text-base text-foreground transition-[border-color,box-shadow] duration-200 outline-none hover:border-foreground/25 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/25 motion-reduce:transition-none",
          className,
        )}
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  placeholder,
  description,
  error,
  disabled = false,
  required = true,
}: SelectFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const items = Object.fromEntries(
    options.map((option) => [option.value, option.label]),
  );

  return (
    <div data-slot="form-field" className="flex flex-col gap-2">
      <Label htmlFor={id} className="leading-snug">
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>
      <Select
        value={value || null}
        onValueChange={(next) =>
          onChange(typeof next === "string" ? next : "")
        }
        items={items}
        disabled={disabled}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [descriptionId, errorId].filter(Boolean).join(" ") || undefined
          }
          aria-required={required || undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent align="start">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {description ? (
        <p
          id={descriptionId}
          className="text-xs leading-relaxed text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
        >
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

function CategoryStep({
  categories,
  selectedIds,
  onToggle,
  selectionError,
  pending,
}: {
  categories: PublicCategory[];
  selectedIds: string[];
  onToggle: (categoryId: string) => void;
  selectionError: string | null;
  pending: boolean;
}) {
  const selectedSet = new Set(selectedIds);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground">
          <span className="font-medium text-foreground">
            {selectedIds.length}
          </span>{" "}
          selected · up to {REQUEST_MAX_ITEMS} categories per request
        </p>
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheckIcon aria-hidden="true" className="size-3.5 text-primary" />
          Only active Admin categories are shown
        </p>
      </div>
      {selectionError ? <FormAlert tone="error">{selectionError}</FormAlert> : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const selected = selectedSet.has(category.id);
          return (
            <label
              key={category.id}
              data-slot="pickup-category-option"
              data-selected={selected || undefined}
              className={cn(
                "group relative flex cursor-pointer flex-col gap-3 rounded-2xl border p-3 transition-[border-color,box-shadow,background-color] duration-200 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-card motion-reduce:transition-none",
                selected
                  ? "border-primary bg-accent/70 ring-2 ring-primary/25"
                  : "border-border bg-card hover:border-primary/45",
              )}
            >
              <input
                type="checkbox"
                className="peer sr-only"
                checked={selected}
                onChange={() => onToggle(category.id)}
                disabled={pending}
                aria-label={`${category.name} — ${formatTakaFromPoisha(category.pricePerKgPoisha)} per kg`}
              />
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted">
                <Image
                  src={category.image.url}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 30vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-2 right-2 flex size-6 items-center justify-center rounded-full border transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card/90 text-transparent backdrop-blur-sm",
                  )}
                >
                  <CheckIcon className="size-3.5" />
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                  <p className="min-w-0 font-display text-base leading-snug font-semibold tracking-[-0.02em] break-words text-foreground">
                    {category.name}
                  </p>
                  <p className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-foreground">
                    {formatTakaFromPoisha(category.pricePerKgPoisha)}{" "}
                    <span className="text-muted-foreground">/ kg</span>
                  </p>
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {category.description}
                </p>
                {category.acceptedExamples.length > 0 ? (
                  <p className="truncate text-[11px] text-muted-foreground">
                    e.g. {category.acceptedExamples.slice(0, 3).join(", ")}
                  </p>
                ) : null}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}

function QuantityCard({
  control,
  register,
  errors,
  category,
  uploaded,
  uploadError,
  onUploadChange,
  pending,
}: {
  control: Control<PickupWizardFormValues>;
  register: UseFormRegister<PickupWizardFormValues>;
  errors: FieldErrors<PickupWizardFormValues>;
  category: PublicCategory;
  uploaded: UploadedImage | null;
  uploadError?: string;
  onUploadChange: (categoryId: string, value: UploadedImage | null) => void;
  pending: boolean;
}) {
  const weightPath =
    `quantities.${category.id}.weightKg` as FieldPath<PickupWizardFormValues>;
  const descriptionPath =
    `quantities.${category.id}.description` as FieldPath<PickupWizardFormValues>;
  const weightValue =
    (useWatch({ control, name: weightPath }) as string | undefined) ?? "";
  const descriptionValue =
    (useWatch({ control, name: descriptionPath }) as string | undefined) ?? "";
  const categoryErrors = errors.quantities?.[category.id];
  const weightError = categoryErrors?.weightKg?.message;
  const descriptionError = categoryErrors?.description?.message;
  const grams = parseWeightKgToGrams(weightValue);
  const lineFee =
    grams !== null ? estimateLineFeePoisha(grams, category.pricePerKgPoisha) : null;
  const weightId = `pickup-weight-${category.id}`;
  const descriptionId = `pickup-description-${category.id}`;
  const imageId = `pickup-waste-image-${category.id}`;

  return (
    <Card size="sm" data-slot="pickup-quantity-card">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
          <div className="flex min-w-0 items-start gap-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
              <Image
                src={category.image.url}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <CardTitle className="font-display text-lg leading-snug font-semibold tracking-[-0.02em] break-words">
                {category.name}
              </CardTitle>
              <CardDescription className="text-xs">
                {formatTakaFromPoisha(category.pricePerKgPoisha)} per kg
              </CardDescription>
            </div>
          </div>
          <div className="shrink-0 text-left sm:text-right">
            <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Line estimate
            </p>
            <p
              data-slot="pickup-line-estimate"
              className="font-display text-base font-semibold tabular-nums text-foreground"
            >
              {lineFee !== null ? formatTakaFromPoisha(lineFee) : "—"}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <FormField
              id={weightId}
              label="Estimated weight"
              required
              error={weightError}
              description="Kilograms from 0.001 to 10,000, up to 3 decimals (1 g). Used for initial pricing only; actual weight is recorded after collection."
            >
              <div className="relative">
                <Input
                  {...register(weightPath)}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="e.g. 2.5"
                  className="pr-12"
                  disabled={pending}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted-foreground"
                >
                  kg
                </span>
              </div>
            </FormField>
            <FormField
              id={descriptionId}
              label="Description (optional)"
              error={descriptionError}
              description={`Anything the operator should know about this material. ${descriptionValue.trim().length} / ${REQUEST_ITEM_DESCRIPTION_MAX} characters.`}
            >
              <Textarea
                {...register(descriptionPath)}
                rows={3}
                maxLength={REQUEST_ITEM_DESCRIPTION_MAX}
                placeholder="e.g. Rinsed plastic bottles, packed in two bags."
                disabled={pending}
              />
            </FormField>
          </div>
          <ImageUploader
            id={imageId}
            purpose="waste"
            label="Waste photo (optional)"
            description="A clear photo helps the operator verify the material. JPG, PNG or WebP; larger photos are optimised automatically."
            value={uploaded}
            onChange={(next) => onUploadChange(category.id, next)}
            disabled={pending}
            error={uploadError}
            previewAlt={`Waste photo for ${category.name}`}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function QuantityStep({
  control,
  register,
  errors,
  categories,
  uploads,
  uploadErrors,
  onUploadChange,
  pending,
}: {
  control: Control<PickupWizardFormValues>;
  register: UseFormRegister<PickupWizardFormValues>;
  errors: FieldErrors<PickupWizardFormValues>;
  categories: PublicCategory[];
  uploads: Record<string, UploadedImage | null>;
  uploadErrors: Record<string, string>;
  onUploadChange: (categoryId: string, value: UploadedImage | null) => void;
  pending: boolean;
}) {
  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-muted/45 px-4 py-3 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5">
        Estimated weights are only for initial pricing and planning. The
        actual weight is recorded by the operator after collection and the
        final fee is recalculated from it.
      </p>
      <div className="space-y-4">
        {categories.map((category) => (
          <QuantityCard
            key={category.id}
            control={control}
            register={register}
            errors={errors}
            category={category}
            uploaded={uploads[category.id] ?? null}
            uploadError={uploadErrors[category.id]}
            onUploadChange={onUploadChange}
            pending={pending}
          />
        ))}
      </div>
    </div>
  );
}

function DetailsStep({
  control,
  register,
  errors,
  areas,
  pending,
  today,
  onRefreshCatalog,
  refreshing,
  onClearFieldError,
}: {
  control: Control<PickupWizardFormValues>;
  register: UseFormRegister<PickupWizardFormValues>;
  errors: FieldErrors<PickupWizardFormValues>;
  areas: PublicArea[];
  pending: boolean;
  today: string;
  onRefreshCatalog: () => void;
  refreshing: boolean;
  onClearFieldError: (name: string) => void;
}) {
  const addressValue = useWatch({ control, name: "addressLine" }) ?? "";
  const instructionsValue = useWatch({ control, name: "instructions" }) ?? "";
  const groupedAreas = new Map<string, PublicArea[]>();
  for (const area of areas) {
    const group = groupedAreas.get(area.city) ?? [];
    group.push(area);
    groupedAreas.set(area.city, group);
  }
  const areaGroups = Array.from(groupedAreas.entries()).sort(([left], [right]) => {
    if (left === "Dhaka") return -1;
    if (right === "Dhaka") return 1;
    return left.localeCompare(right);
  });
  const timeSlotOptions = PICKUP_TIME_SLOT_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
  }));

  if (areas.length === 0) {
    return (
      <EmptyState
        icon={<MapPinIcon aria-hidden="true" />}
        title="No active service areas right now"
        description="Pickup requests need an active service area managed by Admin. Refresh to check again, or come back once a zone opens near you."
        action={
          <Button
            type="button"
            variant="outline"
            onClick={onRefreshCatalog}
            loading={refreshing}
          >
            <RefreshCwIcon aria-hidden="true" />
            Refresh areas
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <Controller
        control={control}
        name="serviceAreaId"
        render={({ field }) => (
          <FormField
            id="pickup-area"
            label="City, upazila or neighbourhood"
            required
            error={errors.serviceAreaId?.message}
            description="Doorstep pickup is available across all 64 districts. Pick your area from the list; the district groups make long lists easier to browse."
          >
            <AreaSelect
              value={typeof field.value === "string" ? field.value : ""}
              onChange={(event) => {
                field.onChange(event.target.value);
                onClearFieldError("serviceAreaId");
              }}
              disabled={pending}
            >
              <option value="" disabled>
                Select your pickup area
              </option>
              {areaGroups.map(([city, items]) => (
                <optgroup key={city} label={`${city} district`}>
                  {items.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </AreaSelect>
          </FormField>
        )}
      />

      <FormField
        id="pickup-address"
        label="Pickup address"
        required
        error={errors.addressLine?.message}
        description={`Include house, road and area so the operator can find you. ${addressValue.trim().length} / ${REQUEST_ADDRESS_MAX} characters.`}
      >
        <Input
          {...register("addressLine")}
          autoComplete="street-address"
          maxLength={REQUEST_ADDRESS_MAX}
          placeholder="e.g. House 42, Road 11, Banani"
          disabled={pending}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="pickup-date"
          label="Preferred pickup date"
          required
          error={errors.preferredDate?.message}
          description="Today or later in Asia/Dhaka. Admin and the operator confirm the exact arrival window."
        >
          <Input
            {...register("preferredDate")}
            type="date"
            min={today}
            disabled={pending}
          />
        </FormField>
        <Controller
          control={control}
          name="preferredTimeSlot"
          render={({ field }) => (
            <SelectField
              id="pickup-time-slot"
              label="Preferred time slot"
              value={typeof field.value === "string" ? field.value : ""}
              onChange={(value) => {
                field.onChange(value);
                onClearFieldError("preferredTimeSlot");
              }}
              options={timeSlotOptions}
              placeholder="Choose a time slot"
              description="Morning 8am–12pm, afternoon 12–4pm or evening 4–8pm."
              error={errors.preferredTimeSlot?.message}
              disabled={pending}
            />
          )}
        />
      </div>

      <FormField
        id="pickup-instructions"
        label="Additional instructions (optional)"
        error={errors.instructions?.message}
        description={`Gate codes, call-ahead requests or packaging notes. ${instructionsValue.trim().length} / ${REQUEST_INSTRUCTIONS_MAX} characters.`}
      >
        <Textarea
          {...register("instructions")}
          rows={3}
          maxLength={REQUEST_INSTRUCTIONS_MAX}
          placeholder="e.g. Ring the bell twice; bags are beside the gate."
          disabled={pending}
        />
      </FormField>
    </div>
  );
}

function ReviewStep({
  control,
  selectedCategories,
  areas,
  uploads,
  pending,
  submitError,
  onEditStep,
}: {
  control: Control<PickupWizardFormValues>;
  selectedCategories: PublicCategory[];
  areas: PublicArea[];
  uploads: Record<string, UploadedImage | null>;
  pending: boolean;
  submitError: string | null;
  onEditStep: (step: 1 | 2 | 3) => void;
}) {
  const values = useWatch({ control }) as PickupWizardFormValues;
  const quantities = values?.quantities ?? {};
  const area = areas.find((item) => item.id === values?.serviceAreaId);
  const lines = selectedCategories.map((category) => {
    const quantity = quantities[category.id];
    const grams = parseWeightKgToGrams(quantity?.weightKg ?? "");
    const fee =
      grams !== null
        ? estimateLineFeePoisha(grams, category.pricePerKgPoisha)
        : null;
    return {
      category,
      grams,
      fee,
      description: (quantity?.description ?? "").trim(),
      upload: uploads[category.id] ?? null,
    };
  });
  const allPriced = lines.length > 0 && lines.every((line) => line.fee !== null);
  const totalFee = allPriced
    ? lines.reduce((total, line) => total + (line.fee ?? 0), 0)
    : null;
  const allWeighed =
    lines.length > 0 && lines.every((line) => line.grams !== null);
  const totalGrams = allWeighed
    ? lines.reduce((total, line) => total + (line.grams ?? 0), 0)
    : null;

  return (
    <div className="space-y-5">
      {submitError ? <FormAlert tone="error">{submitError}</FormAlert> : null}

      <Card size="sm">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <CardTitle className="font-display text-lg font-semibold">
                Categories &amp; quantities
              </CardTitle>
              <CardDescription>
                Estimated weights drive the initial estimate; the operator
                records the actual weight after collection.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onEditStep(1)}
                disabled={pending}
              >
                Edit categories
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onEditStep(2)}
                disabled={pending}
              >
                Edit quantities
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {lines.map((line) => (
            <div
              key={line.category.id}
              data-slot="pickup-review-line"
              className="flex flex-col gap-3 rounded-xl border border-border/70 p-3 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                  <Image
                    src={line.upload?.url ?? line.category.image.url}
                    alt={
                      line.upload
                        ? `Waste photo for ${line.category.name}`
                        : ""
                    }
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="font-medium break-words text-foreground">
                    {line.category.name}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {line.grams !== null
                      ? formatKgFromGrams(line.grams)
                      : "Weight needed"}{" "}
                    · {formatTakaFromPoisha(line.category.pricePerKgPoisha)} /
                    kg
                    {line.upload ? " · Photo attached" : ""}
                  </p>
                  {line.description ? (
                    <p className="text-xs leading-relaxed break-words text-muted-foreground">
                      “{line.description}”
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Line estimate
                </p>
                <p className="font-display text-base font-semibold tabular-nums text-foreground">
                  {line.fee !== null ? formatTakaFromPoisha(line.fee) : "—"}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <CardTitle className="font-display text-lg font-semibold">
                  Pickup details
                </CardTitle>
                <CardDescription>
                  Admin and the operator use these to schedule collection.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => onEditStep(3)}
                disabled={pending}
              >
                Edit pickup
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPinIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Service area
                  </dt>
                  <dd className="font-medium break-words text-foreground">
                    {area ? `${area.name} · ${area.city}` : "Not selected"}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <HomeIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Pickup address
                  </dt>
                  <dd className="font-medium break-words text-foreground">
                    {values?.addressLine || "—"}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDaysIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Preferred date &amp; time
                  </dt>
                  <dd className="font-medium text-foreground">
                    {values?.preferredDate
                      ? formatDhakaDate(values.preferredDate)
                      : "—"}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {pickupTimeSlotLabel(values?.preferredTimeSlot)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <InfoIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Instructions
                  </dt>
                  <dd className="leading-relaxed break-words text-muted-foreground">
                    {values?.instructions?.trim()
                      ? values.instructions
                      : "No extra instructions."}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card size="sm" className="border-primary/20 bg-accent/45">
          <CardHeader>
            <CardTitle className="font-display text-lg font-semibold">
              Estimated collection fee
            </CardTitle>
            <CardDescription>
              Calculated with current Admin rates. Nothing is charged when you
              submit.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p
              data-slot="pickup-estimated-fee"
              className="font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums text-foreground"
            >
              {totalFee !== null ? formatTakaFromPoisha(totalFee) : "—"}
            </p>
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Selected categories</dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {selectedCategories.length}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">
                  Total estimated weight
                </dt>
                <dd className="font-medium tabular-nums text-foreground">
                  {totalGrams !== null ? formatKgFromGrams(totalGrams) : "—"}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The final fee is confirmed by the server after the operator
              records the actual collected weight. You pay only after
              collection is verified.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SubmittedStep({
  request,
  onStartAnother,
}: {
  request: CustomerRequestDetail;
  onStartAnother: () => void;
}) {
  const paymentLabel =
    request.paymentStatus === "UNPAID"
      ? "Payment · Unpaid"
      : `Payment · ${request.paymentStatus}`;

  return (
    <Card data-slot="pickup-confirmation">
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <CircleCheckIcon aria-hidden="true" className="size-7" />
          </span>
          <p className="metric mt-4 text-xs font-medium tracking-[0.2em] text-primary uppercase">
            Request submitted
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground sm:text-3xl">
            Your pickup request is in.
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Admin has been notified and will review your request. Keep the
            request number below handy, or open the request to follow its
            status, collection and recycling timeline.
          </p>
          <div className="mt-4 rounded-2xl border border-primary/25 bg-accent/60 px-5 py-3">
            <p className="metric text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Request number
            </p>
            <p
              data-slot="request-number"
              className="mt-0.5 font-mono text-xl font-semibold tracking-[0.08em] text-foreground sm:text-2xl"
            >
              {request.requestNumber}
            </p>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <StatusBadge tone="info" icon={<ClockIcon aria-hidden="true" />}>
              Requested
            </StatusBadge>
            <StatusBadge tone="neutral" icon={<WalletIcon aria-hidden="true" />}>
              {paymentLabel}
            </StatusBadge>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <h3 className="font-display text-base font-semibold text-foreground">
              Pickup details
            </h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPinIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Service area
                  </dt>
                  <dd className="font-medium break-words text-foreground">
                    {request.serviceArea.name} · {request.serviceArea.city}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <HomeIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Pickup address
                  </dt>
                  <dd className="font-medium break-words text-foreground">
                    {request.pickup.addressLine}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CalendarDaysIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Preferred date &amp; time
                  </dt>
                  <dd className="font-medium text-foreground">
                    {formatDhakaDate(request.pickup.preferredDate)}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <InfoIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">
                    Instructions
                  </dt>
                  <dd className="leading-relaxed break-words text-muted-foreground">
                    {request.pickup.instructions ?? "No extra instructions."}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ClockIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Submitted</dt>
                  <dd className="font-medium text-foreground">
                    {formatDhakaDateTime(request.createdAt)}
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="space-y-3 rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-foreground">
                Items &amp; estimate
              </h3>
              <span className="font-display text-lg font-semibold tabular-nums text-foreground">
                {formatTakaFromPoisha(request.estimatedFeePoisha)}
              </span>
            </div>
            <ul className="space-y-2.5">
              {request.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium break-words text-foreground">
                      {item.category.name}
                    </p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {formatKgFromGrams(item.estimatedGrams)} ·{" "}
                      {formatTakaFromPoisha(item.unitPricePoishaPerKg)} / kg
                    </p>
                    {item.description ? (
                      <p className="text-xs leading-relaxed break-words text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                    {formatTakaFromPoisha(item.estimatedLineFeePoisha)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Estimated fee uses current Admin pricing. The final fee is
              confirmed after the operator records actual weight; no payment is
              due yet.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <Button type="button" variant="outline" onClick={onStartAnother}>
            Start another request
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/dashboard" />}>
            <HomeIcon aria-hidden="true" />
            Back to dashboard
          </Button>
          <Button nativeButton={false} render={<Link href={`/dashboard/requests/${request.id}`} />}>
            View request details
            <ArrowRightIcon aria-hidden="true" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function LoadingState() {
  return (
    <Card aria-busy="true" data-slot="pickup-wizard-loading">
      <CardContent className="space-y-5">
        <span role="status" className="sr-only">
          Loading active categories and service areas…
        </span>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3">
          {STEP_META.map((item) => (
            <div key={item.step} className="flex flex-col items-center gap-1.5">
              <Skeleton className="size-7 rounded-full sm:size-9" />
              <Skeleton className="h-3 w-12" />
            </div>
          ))}
        </div>
        <Skeleton className="h-20 rounded-2xl" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-64 rounded-2xl" />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function RequestPickupWizard() {
  const [initialValues] = useState(createEmptyPickupWizardValues);
  const catalogQuery = usePickupCatalog();
  const createMutation = useCreateCustomerRequest();

  const {
    control,
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PickupWizardFormValues>({
    resolver: zodResolver(pickupWizardFormSchema),
    defaultValues: initialValues,
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const [step, setStep] = useState<WizardStep>(1);
  const [uploads, setUploads] = useState<Record<string, UploadedImage | null>>(
    {},
  );
  const [uploadErrors, setUploadErrors] = useState<Record<string, string>>({});
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdRequest, setCreatedRequest] =
    useState<CustomerRequestDetail | null>(null);
  const preselectedRef = useRef(false);

  const selectedIds = useWatch({ control, name: "selectedCategoryIds" }) ?? [];
  const pending = isSubmitting || createMutation.isPending;

  const catalog = catalogQuery.data ?? { categories: [], areas: [] };
  const categories = catalog.categories;
  const areas = catalog.areas;
  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  );
  const selectedCategories = selectedIds
    .map((id) => categoryMap.get(id))
    .filter((category): category is PublicCategory => Boolean(category));
  const hasMissingSelected = selectedIds.length > selectedCategories.length;
  const today = dhakaDateString();

  // Optional `?category=<slug>` and `?area=<id>` preselection: only active
  // catalog rows match; unknown values are silently ignored.
  useEffect(() => {
    if (!catalogQuery.data || preselectedRef.current) return;
    preselectedRef.current = true;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    const slug = params.get("category")?.trim().toLowerCase();
    if (slug) {
      const match = catalogQuery.data.categories.find(
        (category) => category.slug.toLowerCase() === slug,
      );
      if (match) {
        const current = getValues("selectedCategoryIds");
        if (
          !current.includes(match.id) &&
          current.length < REQUEST_MAX_ITEMS
        ) {
          setValue("selectedCategoryIds", [...current, match.id], {
            shouldDirty: true,
          });
          const quantities = getValues("quantities");
          if (!quantities[match.id]) {
            setValue(
              "quantities",
              { ...quantities, [match.id]: createEmptyQuantityEntry() },
              { shouldDirty: true },
            );
          }
        }
      }
    }

    const areaId = params.get("area")?.trim();
    if (areaId) {
      const match = catalogQuery.data.areas.find(
        (area) => area.id === areaId,
      );
      if (match) {
        setValue("serviceAreaId", match.id, { shouldDirty: true });
      }
    }
  }, [catalogQuery.data, getValues, setValue]);

  function handleFormChange(event: FormEvent<HTMLFormElement>) {
    const target = event.target as
      | HTMLInputElement
      | HTMLTextAreaElement
      | HTMLSelectElement
      | null;
    const fieldName = target?.name;
    if (fieldName) {
      clearErrors(fieldName as FieldPath<PickupWizardFormValues>);
    }
    setSubmitError(null);
  }

  function clearFieldError(name: string) {
    clearErrors(name as FieldPath<PickupWizardFormValues>);
    setSubmitError(null);
  }

  function toggleCategory(categoryId: string) {
    setSubmitError(null);
    const current = getValues("selectedCategoryIds");
    if (current.includes(categoryId)) {
      setSelectionError(null);
      setValue(
        "selectedCategoryIds",
        current.filter((id) => id !== categoryId),
        { shouldDirty: true },
      );
      clearErrors(
        `quantities.${categoryId}.weightKg` as FieldPath<PickupWizardFormValues>,
      );
      clearErrors(
        `quantities.${categoryId}.description` as FieldPath<PickupWizardFormValues>,
      );
      return;
    }
    if (current.length >= REQUEST_MAX_ITEMS) {
      setSelectionError(
        `A request can include at most ${REQUEST_MAX_ITEMS} categories. Remove one to add another.`,
      );
      return;
    }
    setSelectionError(null);
    setValue("selectedCategoryIds", [...current, categoryId], {
      shouldDirty: true,
    });
    const quantities = getValues("quantities");
    if (!quantities[categoryId]) {
      setValue(
        "quantities",
        { ...quantities, [categoryId]: createEmptyQuantityEntry() },
        { shouldDirty: true },
      );
    }
  }

  function handleUploadChange(
    categoryId: string,
    uploaded: UploadedImage | null,
  ) {
    setUploads((current) => {
      const next = { ...current };
      if (uploaded) next[categoryId] = uploaded;
      else delete next[categoryId];
      return next;
    });
    setUploadErrors((current) => {
      if (!(categoryId in current)) return current;
      const next = { ...current };
      delete next[categoryId];
      return next;
    });
    setSubmitError(null);
  }

  function validateStep(target: 1 | 2 | 3): boolean {
    const values = getValues();
    if (target === 1) {
      setSelectionError(null);
      const result = pickupCategoriesStepSchema.safeParse({
        selectedCategoryIds: values.selectedCategoryIds,
      });
      if (result.success) return true;
      setSelectionError(
        result.error.issues[0]?.message ?? "Select at least one waste category.",
      );
      return false;
    }
    if (target === 2) {
      const ids = values.selectedCategoryIds;
      for (const id of ids) {
        clearErrors(
          `quantities.${id}.weightKg` as FieldPath<PickupWizardFormValues>,
        );
        clearErrors(
          `quantities.${id}.description` as FieldPath<PickupWizardFormValues>,
        );
      }
      const result = pickupQuantitiesStepSchema.safeParse({
        selectedCategoryIds: ids,
        quantities: values.quantities,
      });
      if (result.success) return true;
      for (const issue of result.error.issues) {
        if (issue.path.length === 0) continue;
        setError(issue.path.join(".") as FieldPath<PickupWizardFormValues>, {
          type: "manual",
          message: issue.message,
        });
      }
      return false;
    }
    clearErrors([
      "serviceAreaId",
      "addressLine",
      "preferredDate",
      "preferredTimeSlot",
      "instructions",
    ]);
    const result = pickupDetailsStepSchema.safeParse({
      serviceAreaId: values.serviceAreaId,
      addressLine: values.addressLine,
      preferredDate: values.preferredDate,
      preferredTimeSlot: values.preferredTimeSlot,
      instructions: values.instructions,
    });
    if (result.success) return true;
    for (const issue of result.error.issues) {
      const field = issue.path.join(".");
      if (!field) continue;
      setError(field as FieldPath<PickupWizardFormValues>, {
        type: "manual",
        message: issue.message,
      });
    }
    return false;
  }

  function validateBeforeSubmit(): boolean {
    clearErrors();
    setSelectionError(null);
    const result = pickupWizardFormSchema.safeParse(getValues());
    if (result.success) return true;
    let targetStep: 1 | 2 | 3 | 4 = 4;
    let selectionMessage: string | null = null;
    let mapped = false;
    for (const issue of result.error.issues) {
      const [root, second, third] = issue.path;
      if (root === "selectedCategoryIds") {
        selectionMessage ??= issue.message;
        if (targetStep > 1) targetStep = 1;
        mapped = true;
      } else if (
        root === "quantities" &&
        typeof second === "string" &&
        typeof third === "string"
      ) {
        setError(
          `quantities.${second}.${third}` as FieldPath<PickupWizardFormValues>,
          { type: "manual", message: issue.message },
        );
        if (targetStep > 2) targetStep = 2;
        mapped = true;
      } else if (
        root === "serviceAreaId" ||
        root === "addressLine" ||
        root === "preferredDate" ||
        root === "preferredTimeSlot" ||
        root === "instructions"
      ) {
        setError(root as FieldPath<PickupWizardFormValues>, {
          type: "manual",
          message: issue.message,
        });
        if (targetStep > 3) targetStep = 3;
        mapped = true;
      }
    }
    if (selectionMessage) setSelectionError(selectionMessage);
    if (!mapped) {
      setSubmitError(
        result.error.issues[0]?.message ?? "Please review your request details.",
      );
      return false;
    }
    if (targetStep !== 4) {
      setStep(targetStep);
      scrollToWizardTop();
    }
    return false;
  }

  function goBack() {
    if (pending) return;
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
    else if (step === 4) setStep(3);
    setSubmitError(null);
    scrollToWizardTop();
  }

  function goNext() {
    if (pending) return;
    if (step === 1) {
      if (!validateStep(1)) return;
      setStep(2);
      scrollToWizardTop();
      return;
    }
    if (step === 2) {
      if (hasMissingSelected) {
        setStep(1);
        scrollToWizardTop();
        return;
      }
      if (!validateStep(2)) return;
      setStep(3);
      scrollToWizardTop();
      return;
    }
    if (step === 3) {
      if (!validateStep(3)) return;
      setStep(4);
      scrollToWizardTop();
      return;
    }
    if (step === 4) void submitRequest();
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || createdRequest) return;
    goNext();
  }

  async function submitRequest() {
    if (pending) return;
    setSubmitError(null);
    if (hasMissingSelected) {
      setStep(1);
      scrollToWizardTop();
      return;
    }
    if (!validateBeforeSubmit()) return;
    await handleSubmit(onSubmitRequest)();
  }

  async function onSubmitRequest(values: PickupWizardFormValues) {
    setSubmitError(null);
    let payload: CustomerRequestCreatePayload;
    try {
      const uploadIds: Record<string, string | null> = {};
      for (const categoryId of values.selectedCategoryIds) {
        uploadIds[categoryId] = uploads[categoryId]?.id ?? null;
      }
      payload = buildCustomerRequestCreatePayload(values, uploadIds);
    } catch {
      setSubmitError(
        "Some request details are incomplete. Please review each step and try again.",
      );
      setStep(2);
      scrollToWizardTop();
      return;
    }
    try {
      const created = await createMutation.mutateAsync(payload);
      setCreatedRequest(created);
      setStep(5);
      toast.success(`Pickup request ${created.requestNumber} submitted.`);
      scrollToWizardTop();
    } catch (caught) {
      if (caught instanceof ApiError) {
        const mapped = mapCustomerRequestCreateError(
          caught,
          getValues("selectedCategoryIds"),
        );
        clearErrors();
        if (mapped.selectionMessage) {
          setSelectionError(mapped.selectionMessage);
        }
        for (const field of mapped.fieldErrors) {
          setError(field.path as FieldPath<PickupWizardFormValues>, {
            type: "server",
            message: field.message,
          });
        }
        if (mapped.uploadErrors.length > 0) {
          setUploadErrors((current) => {
            const next = { ...current };
            for (const item of mapped.uploadErrors) {
              next[item.categoryId] = item.message;
            }
            return next;
          });
        }
        if (mapped.formMessage) setSubmitError(mapped.formMessage);
        if (mapped.step !== 4) {
          setStep(mapped.step);
          scrollToWizardTop();
        }
        if (mapped.formMessage) {
          toast.error(mapped.formMessage);
        } else if (mapped.uploadErrors.length > 0) {
          toast.error("One of the waste photos needs attention.");
        } else {
          toast.error("Some request details need attention.");
        }
        return;
      }
      setSubmitError(
        getApiErrorMessage(
          caught,
          "We couldn't submit your request. Please try again.",
        ),
      );
      toast.error("We couldn't submit your request.");
    }
  }

  function startAnotherRequest() {
    reset(createEmptyPickupWizardValues());
    setUploads({});
    setUploadErrors({});
    setSelectionError(null);
    setSubmitError(null);
    setCreatedRequest(null);
    createMutation.reset();
    setStep(1);
    scrollToWizardTop();
  }

  const header = (
    <PageHeader
      eyebrow="Customer workspace · Pickup request"
      title="Request a waste pickup"
      description="Tell us what you're handing over, roughly how much it weighs and where to collect it. Your estimated fee is calculated as you go, and nothing is charged until after collection is verified."
    />
  );

  if (catalogQuery.isPending) {
    return (
      <div data-slot="request-pickup-wizard" className="space-y-6">
        {header}
        <LoadingState />
      </div>
    );
  }

  if (catalogQuery.isError && !catalogQuery.data) {
    return (
      <div data-slot="request-pickup-wizard" className="space-y-6">
        {header}
        <Card>
          <CardContent>
            <EmptyState
              icon={<CircleAlertIcon aria-hidden="true" />}
              title="Pickup options couldn't load"
              description={getApiErrorMessage(
                catalogQuery.error,
                "We couldn't load active categories and service areas right now. Please try again.",
              )}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void catalogQuery.refetch()}
                  loading={catalogQuery.isFetching}
                >
                  <RefreshCwIcon aria-hidden="true" />
                  Try again
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (createdRequest && step === 5) {
    return (
      <div data-slot="request-pickup-wizard" className="space-y-6">
        {header}
        <Card size="sm">
          <CardContent>
            <WizardStepper step={5} />
          </CardContent>
        </Card>
        <SubmittedStep
          request={createdRequest}
          onStartAnother={startAnotherRequest}
        />
      </div>
    );
  }

  const heading = STEP_HEADINGS[step as FormStep] ?? STEP_HEADINGS[1];
  const noCategories = categories.length === 0;

  return (
    <div data-slot="request-pickup-wizard" className="space-y-6">
      {header}

      {catalogQuery.isError && catalogQuery.data ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh the catalog. Showing the last loaded
              categories and areas.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void catalogQuery.refetch()}
              loading={catalogQuery.isFetching}
            >
              Retry
            </Button>
          </span>
        </FormAlert>
      ) : null}

      <Card size="sm">
        <CardContent>
          <WizardStepper step={step} />
        </CardContent>
      </Card>

      {noCategories && step === 1 ? (
        <Card>
          <CardContent>
            <EmptyState
              icon={<PackageSearchIcon aria-hidden="true" />}
              title="No waste categories are open for collection right now"
              description="Admin hasn't activated any waste categories yet. Refresh to check again, or come back soon — new categories appear here as soon as they go live."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void catalogQuery.refetch()}
                  loading={catalogQuery.isFetching}
                >
                  <RefreshCwIcon aria-hidden="true" />
                  Refresh categories
                </Button>
              }
            />
          </CardContent>
        </Card>
      ) : (
        <form
          onSubmit={handleFormSubmit}
          onChange={handleFormChange}
          noValidate
          aria-busy={pending || undefined}
          data-slot="pickup-wizard-form"
        >
          <Card>
            <CardHeader className="gap-1.5">
              <div className="space-y-1.5">
                <p className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                  {heading.eyebrow}
                </p>
                <CardTitle className="font-display text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-[1.75rem]">
                  {heading.title}
                </CardTitle>
                <CardDescription className="max-w-2xl text-sm leading-relaxed">
                  {heading.description}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {hasMissingSelected && (step === 2 || step === 4) ? (
                <FormAlert tone="error">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>
                      One or more selected categories are no longer available.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        scrollToWizardTop();
                      }}
                      className="font-medium underline underline-offset-4"
                    >
                      Update categories
                    </button>
                  </span>
                </FormAlert>
              ) : null}

              {step === 1 ? (
                <CategoryStep
                  categories={categories}
                  selectedIds={selectedIds}
                  onToggle={toggleCategory}
                  selectionError={selectionError}
                  pending={pending}
                />
              ) : null}

              {step === 2 ? (
                <QuantityStep
                  control={control}
                  register={register}
                  errors={errors}
                  categories={selectedCategories}
                  uploads={uploads}
                  uploadErrors={uploadErrors}
                  onUploadChange={handleUploadChange}
                  pending={pending}
                />
              ) : null}

              {step === 3 ? (
                <DetailsStep
                  control={control}
                  register={register}
                  errors={errors}
                  areas={areas}
                  pending={pending}
                  today={today}
                  onRefreshCatalog={() => void catalogQuery.refetch()}
                  refreshing={catalogQuery.isFetching}
                  onClearFieldError={clearFieldError}
                />
              ) : null}

              {step === 4 ? (
                <ReviewStep
                  control={control}
                  selectedCategories={selectedCategories}
                  areas={areas}
                  uploads={uploads}
                  pending={pending}
                  submitError={submitError}
                  onEditStep={(target) => {
                    if (pending) return;
                    setSubmitError(null);
                    setStep(target);
                    scrollToWizardTop();
                  }}
                />
              ) : null}
            </CardContent>

            <CardFooter className="flex flex-col-reverse items-stretch gap-2 border-t bg-muted/40 sm:flex-row sm:items-center sm:justify-between">
              {step === 1 ? (
                <Link
                  href="/dashboard"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "default" }),
                    "justify-center",
                  )}
                >
                  Back to dashboard
                </Link>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={goBack}
                  disabled={pending}
                  data-slot="pickup-back"
                >
                  <ArrowLeftIcon aria-hidden="true" />
                  Back
                </Button>
              )}

              {step < 4 ? (
                <Button
                  type="button"
                  onClick={goNext}
                  disabled={
                    pending ||
                    (step === 1 && noCategories) ||
                    (step === 2 && selectedCategories.length === 0) ||
                    hasMissingSelected ||
                    (step === 3 && areas.length === 0)
                  }
                  data-slot="pickup-next"
                >
                  {step === 1
                    ? "Continue to quantities"
                    : step === 2
                      ? "Continue to pickup details"
                      : "Review request"}
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  loading={pending}
                  disabled={pending || hasMissingSelected}
                  data-slot="pickup-submit"
                >
                  {pending ? "Submitting request…" : "Submit request"}
                </Button>
              )}
            </CardFooter>
          </Card>
        </form>
      )}

      {step === 4 && !pending ? (
        <p className="flex items-start justify-center gap-1.5 px-2 text-center text-xs leading-relaxed text-muted-foreground">
          <TruckIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          Submitting sends the request to Admin for review. You can&apos;t
          assign an operator or approve your own request.
        </p>
      ) : null}
      {step === 1 ? (
        <p className="flex items-start justify-center gap-1.5 px-2 text-center text-xs leading-relaxed text-muted-foreground">
          <SparklesIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
          Prices and categories come live from Bin Smart&apos;s active catalog.
        </p>
      ) : null}
    </div>
  );
}
