"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  CircleDollarSignIcon,
  InfoIcon,
  PackageCheckIcon,
  PencilIcon,
  ScaleIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  OPERATOR_COLLECTION_NOTES_MAX,
  buildOperatorCollectionPayload,
  createOperatorCollectionFormValues,
  operatorCollectionItemFieldError,
  operatorRequestFieldError,
  previewOperatorCollectionFee,
  type OperatorRequestDetail,
  type OperatorRequestItem,
} from "@/lib/operator-requests";
import { dhakaDateString } from "@/lib/customer-requests";
import {
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import { useRecordOperatorCollection } from "@/hooks/use-operator-requests";
import { FormAlert } from "@/components/auth/form-alert";
import { ImageUploader } from "@/components/uploads/image-uploader";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { UploadedImage } from "@/lib/uploads";

type CollectionMode = "record" | "correct";

interface RecordCollectionDialogProps {
  request: OperatorRequestDetail;
}

/**
 * Operator collection dialog. Only rendered while the request is `SCHEDULED`
 * (first recording → `COLLECTED`) or `COLLECTED` (correction while the final
 * fee is still unconfirmed). Collects actual kilograms per stored item, a
 * Dhaka today-or-earlier collection date, optional notes and an optional
 * proof photo. The payload carries only item ids + grams, date, notes and the
 * proof upload id; the server recalculates and stores the final fee.
 */
export function RecordCollectionDialog({ request }: RecordCollectionDialogProps) {
  const collectionMutation = useRecordOperatorCollection();
  const [open, setOpen] = useState(false);
  const pending = collectionMutation.isPending;
  const mode: CollectionMode =
    request.status === "COLLECTED" ? "correct" : "record";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot="record-collection-trigger"
        data-mode={mode}
        className={cn(
          buttonVariants({
            variant: mode === "correct" ? "outline" : "default",
            size: "sm",
          }),
          "h-10",
        )}
      >
        {mode === "correct" ? (
          <PencilIcon aria-hidden="true" />
        ) : (
          <PackageCheckIcon aria-hidden="true" />
        )}
        {mode === "correct" ? "Edit collection" : "Record collection"}
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="record-collection-dialog"
            data-mode={mode}
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(94dvh,820px)] w-[min(96vw,680px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <RecordCollectionForm
              request={request}
              mode={mode}
              mutation={collectionMutation}
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function RecordCollectionForm({
  request,
  mode,
  mutation,
  onClose,
}: {
  request: OperatorRequestDetail;
  mode: CollectionMode;
  mutation: ReturnType<typeof useRecordOperatorCollection>;
  onClose: () => void;
}) {
  const [values, setValues] = useState(() =>
    createOperatorCollectionFormValues(request),
  );
  const [newProof, setNewProof] = useState<UploadedImage | null>(null);
  const [proofCleared, setProofCleared] = useState(false);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [collectedDateError, setCollectedDateError] = useState<string | null>(
    null,
  );
  const [notesError, setNotesError] = useState<string | null>(null);
  const [proofError, setProofError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const pending = mutation.isPending;

  const preview = previewOperatorCollectionFee(request, values.weightsKg);
  const previewByItem = new Map(
    preview.lines.map((line) => [line.itemId, line] as const),
  );
  const isCorrection = mode === "correct";
  const today = dhakaDateString();
  const dateId = `collection-date-${request.id}`;
  const notesId = `collection-notes-${request.id}`;
  const dateErrorId = collectedDateError ? `${dateId}-error` : undefined;
  const notesErrorId = notesError ? `${notesId}-error` : undefined;
  const dateHintId = `${dateId}-hint`;
  const notesHintId = `${notesId}-hint`;
  const savedProofUrl = proofCleared
    ? null
    : (request.collection?.proofImage?.url ?? null);

  function updateWeight(itemId: string, value: string) {
    setValues((current) => ({
      ...current,
      weightsKg: { ...current.weightsKg, [itemId]: value },
    }));
    if (itemErrors[itemId]) {
      setItemErrors((current) => {
        const next = { ...current };
        delete next[itemId];
        return next;
      });
    }
    if (formError) setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);
    const proofImageUploadId = newProof
      ? newProof.id
      : proofCleared
        ? null
        : undefined;
    const built = buildOperatorCollectionPayload(
      request,
      values,
      proofImageUploadId,
    );
    if (!built.ok) {
      setItemErrors(built.itemErrors);
      setCollectedDateError(built.collectedDateError);
      setNotesError(built.notesError);
      return;
    }
    setItemErrors({});
    setCollectedDateError(null);
    setNotesError(null);
    setProofError(null);
    try {
      const updated = await mutation.mutateAsync({
        id: request.id,
        payload: built.payload,
      });
      const feeLabel = formatTakaFromPoisha(updated.finalFeePoisha);
      toast.success(
        isCorrection
          ? `Collection updated. Final fee recalculated as ${feeLabel}.`
          : `Collection recorded. Final fee calculated as ${feeLabel}. Review the weights, then confirm the final fee.`,
      );
      onClose();
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        (caught.status === 404 || caught.code === "REQUEST_NOT_FOUND")
      ) {
        toast.error("This request is no longer available to you.");
        onClose();
        return;
      }
      if (caught instanceof ApiError && caught.status === 409) {
        toast.error(
          getApiErrorMessage(
            caught,
            "This request changed and can no longer be collected. Refresh to see its latest state.",
          ),
        );
        onClose();
        return;
      }
      if (caught instanceof ApiError && caught.status === 422) {
        const nextItemErrors = operatorCollectionItemFieldError(
          caught,
          request.items,
        );
        const itemsError = operatorRequestFieldError(caught, "items");
        const nextDateError = operatorRequestFieldError(caught, "collectedDate");
        const nextNotesError = operatorRequestFieldError(caught, "notes");
        const nextProofError = operatorRequestFieldError(
          caught,
          "proofImageUploadId",
        );
        setItemErrors(nextItemErrors);
        setCollectedDateError(nextDateError);
        setNotesError(nextNotesError);
        setProofError(nextProofError);
        if (
          Object.keys(nextItemErrors).length > 0 ||
          nextDateError !== null ||
          nextNotesError !== null ||
          nextProofError !== null
        ) {
          if (itemsError) setFormError(itemsError);
          return;
        }
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't save this collection. Please try again.",
        ),
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending || undefined}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            {isCorrection ? "Correct collection" : "Record collection"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            {isCorrection ? "Update collected weights" : "Record actual weights"}{" "}
            for {request.requestNumber}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            {isCorrection
              ? "Fix any weight or date before the final fee is confirmed. Saving recalculates the final fee from the saved unit prices."
              : "Enter the actual collected weight for every waste category. Saving moves this request to Collected and calculates the final fee from the saved unit prices."}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close collection dialog"
          disabled={pending}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "shrink-0 rounded-full",
          )}
        >
          <XIcon aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
        <div className="rounded-xl bg-muted/45 px-3.5 py-3 text-sm ring-1 ring-foreground/5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="metric font-semibold text-foreground">
              {request.requestNumber}
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="break-words text-muted-foreground">
              {request.customer.name} · {request.customer.phone}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed break-words text-muted-foreground">
            {request.serviceArea.name}, {request.serviceArea.city} ·{" "}
            {request.pickup.addressLine}
          </p>
        </div>

        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <fieldset className="space-y-2.5">
          <legend className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ScaleIcon aria-hidden="true" className="size-4 text-primary" />
            Actual collected weights
          </legend>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Enter kilograms with up to 3 decimals (1 g precision). The server
            recalculates each line fee and the final total using the unit prices
            saved at submission — prices cannot be edited here.
          </p>
          <ul className="space-y-2.5">
            {request.items.map((item: OperatorRequestItem) => {
              const inputId = `collection-weight-${request.id}-${item.id}`;
              const itemError = itemErrors[item.id] ?? null;
              const errorId = itemError ? `${inputId}-error` : undefined;
              const hintId = `${inputId}-hint`;
              const line = previewByItem.get(item.id);
              return (
                <li
                  key={item.id}
                  data-slot="collection-item-row"
                  data-item-id={item.id}
                  className="rounded-2xl border border-border/70 p-3.5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <Label
                        htmlFor={inputId}
                        className="text-sm font-medium leading-snug"
                      >
                        {item.category.name}
                        <span className="text-destructive" aria-hidden="true">
                          *
                        </span>
                      </Label>
                      <p
                        id={hintId}
                        className="metric mt-0.5 text-xs leading-relaxed text-muted-foreground"
                      >
                        Estimated {formatKgFromGrams(item.estimatedGrams)} ·{" "}
                        {formatTakaFromPoisha(item.unitPricePoishaPerKg)} / kg
                      </p>
                    </div>
                    <div className="flex shrink-0 items-start gap-2 sm:w-64">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Input
                            id={inputId}
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="0.000"
                            value={values.weightsKg[item.id] ?? ""}
                            onChange={(event) =>
                              updateWeight(item.id, event.target.value)
                            }
                            disabled={pending}
                            aria-invalid={itemError ? true : undefined}
                            aria-describedby={[hintId, errorId]
                              .filter(Boolean)
                              .join(" ")}
                            aria-required
                            data-slot="collection-weight-input"
                          />
                          <span className="text-sm text-muted-foreground">
                            kg
                          </span>
                        </div>
                      </div>
                      <div className="w-24 text-right">
                        <p className="text-[11px] text-muted-foreground">
                          Line fee
                        </p>
                        <p
                          data-slot="collection-line-fee-preview"
                          className="metric text-sm font-medium whitespace-nowrap text-foreground"
                        >
                          {line?.lineFeePoisha === null ||
                          line?.lineFeePoisha === undefined
                            ? "—"
                            : formatTakaFromPoisha(line.lineFeePoisha)}
                        </p>
                      </div>
                    </div>
                  </div>
                  {itemError ? (
                    <p
                      id={errorId}
                      role="alert"
                      className="mt-2 flex items-start gap-1.5 text-sm leading-snug text-destructive"
                    >
                      <InfoIcon
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                      />
                      <span>{itemError}</span>
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </fieldset>

        <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <CircleDollarSignIcon
                aria-hidden="true"
                className="size-4 text-primary"
              />
              Final fee preview
              <span className="font-normal">(saved by the server on submit)</span>
            </p>
            <p
              data-slot="collection-fee-preview"
              className="metric font-display text-xl font-semibold tracking-[-0.02em] tabular-nums text-foreground"
            >
              {preview.totalFeePoisha === null
                ? "—"
                : formatTakaFromPoisha(preview.totalFeePoisha)}
            </p>
          </div>
          <p className="metric mt-1 text-xs text-muted-foreground">
            Total collected weight:{" "}
            {preview.allValid
              ? formatKgFromGrams(preview.totalGrams)
              : "Enter every weight"}
            {isCorrection && request.finalFeePoisha !== null
              ? ` · Current saved fee: ${formatTakaFromPoisha(request.finalFeePoisha)}`
              : ""}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2" data-slot="form-field">
            <Label htmlFor={dateId} className="leading-snug">
              Collection date
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id={dateId}
              type="date"
              value={values.collectedDate}
              max={today}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  collectedDate: event.target.value,
                }));
                if (collectedDateError) setCollectedDateError(null);
                if (formError) setFormError(null);
              }}
              disabled={pending}
              aria-invalid={collectedDateError ? true : undefined}
              aria-describedby={[dateHintId, dateErrorId]
                .filter(Boolean)
                .join(" ")}
              aria-required
            />
            <p
              id={dateHintId}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              Today or earlier in Dhaka time.
            </p>
            {collectedDateError ? (
              <p
                id={dateErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{collectedDateError}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2 sm:col-span-1" data-slot="form-field">
            <div className="flex items-baseline justify-between gap-2">
              <Label htmlFor={notesId} className="leading-snug">
                Collection notes{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <span className="metric text-xs text-muted-foreground">
                {values.notes.trim().length}/{OPERATOR_COLLECTION_NOTES_MAX}
              </span>
            </div>
            <Textarea
              id={notesId}
              rows={3}
              value={values.notes}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  notes: event.target.value,
                }));
                if (notesError) setNotesError(null);
                if (formError) setFormError(null);
              }}
              disabled={pending}
              aria-invalid={notesError ? true : undefined}
              aria-describedby={[notesHintId, notesErrorId]
                .filter(Boolean)
                .join(" ")}
              placeholder="e.g. Two bags collected from the main gate; bottles rinsed."
              className="min-h-20"
            />
            {notesError ? (
              <p
                id={notesErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{notesError}</span>
              </p>
            ) : null}
          </div>
        </div>

        <ImageUploader
          purpose="collection-proof"
          value={newProof}
          onChange={(uploaded) => {
            setNewProof(uploaded);
            if (uploaded) setProofCleared(false);
            if (proofError) setProofError(null);
            if (formError) setFormError(null);
          }}
          existingUrl={savedProofUrl}
          onClearExisting={() => setProofCleared(true)}
          label="Proof of collection photo (optional)"
          description="Optional JPG, PNG or WebP up to 4 MB. Replacing or removing a saved photo takes effect when you save."
          error={proofError ?? undefined}
          disabled={pending}
        />

        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          <span>
            {isCorrection
              ? "Saving adds a collection correction to the timeline and recalculates the final fee. The customer is notified again only when you confirm the final fee."
              : "Saving adds a collected entry to the timeline, notifies the customer that waste was collected, and calculates the final fee. You can still correct weights until the final fee is confirmed."}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="record-collection-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Cancel
        </Dialog.Close>
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending}
          data-slot="record-collection-confirm"
        >
          {pending
            ? isCorrection
              ? "Saving…"
              : "Recording…"
            : isCorrection
              ? "Save collection changes"
              : "Record collection"}
        </Button>
      </div>
    </form>
  );
}
