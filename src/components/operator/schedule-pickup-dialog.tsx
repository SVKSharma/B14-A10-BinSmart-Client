"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  CalendarDaysIcon,
  CalendarCheckIcon,
  ClockIcon,
  InfoIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  PICKUP_TIME_SLOT_OPTIONS,
  dhakaDateString,
  isPickupTimeSlot,
  pickupTimeSlotLabel,
  type PickupTimeSlot,
} from "@/lib/customer-requests";
import {
  createOperatorRequestScheduleValues,
  operatorRequestFieldError,
  operatorRequestScheduleFormSchema,
  operatorScheduleConfirmationLabel,
  operatorScheduleLabel,
  pickupTimeSlotWindow,
  type OperatorRequestDetail,
} from "@/lib/operator-requests";
import { formatDhakaDate } from "@/lib/format";
import { useScheduleOperatorRequest } from "@/hooks/use-operator-requests";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ScheduleMode = "confirm" | "reschedule";

const SLOT_LABELS: Record<string, string> = Object.fromEntries(
  PICKUP_TIME_SLOT_OPTIONS.map((option) => [option.value, option.label]),
);

interface SchedulePickupDialogProps {
  request: OperatorRequestDetail;
}

/**
 * Operator confirm/reschedule dialog. Only rendered while the request is
 * `APPROVED` (first confirmation → `SCHEDULED`) or `SCHEDULED` (reschedule).
 * Collects a real Dhaka today-or-later date and one of the three time slots,
 * validates with Zod and posts only `{ pickupDate, timeSlot }`; the server
 * owns the conditional transition and returns the updated detail.
 */
export function SchedulePickupDialog({ request }: SchedulePickupDialogProps) {
  const scheduleMutation = useScheduleOperatorRequest();
  const [open, setOpen] = useState(false);
  const pending = scheduleMutation.isPending;
  const mode: ScheduleMode =
    request.status === "SCHEDULED" ? "reschedule" : "confirm";

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot="schedule-pickup-trigger"
        data-mode={mode}
        className={cn(
          buttonVariants({
            variant: mode === "confirm" ? "default" : "outline",
            size: "sm",
          }),
          "h-10",
        )}
      >
        {mode === "confirm" ? (
          <CalendarCheckIcon aria-hidden="true" />
        ) : (
          <CalendarDaysIcon aria-hidden="true" />
        )}
        {mode === "confirm" ? "Confirm schedule" : "Reschedule pickup"}
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="schedule-pickup-dialog"
            data-mode={mode}
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,700px)] w-[min(95vw,580px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <SchedulePickupForm
              request={request}
              mode={mode}
              mutation={scheduleMutation}
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function SchedulePickupForm({
  request,
  mode,
  mutation,
  onClose,
}: {
  request: OperatorRequestDetail;
  mode: ScheduleMode;
  mutation: ReturnType<typeof useScheduleOperatorRequest>;
  onClose: () => void;
}) {
  const [values, setValues] = useState(() =>
    createOperatorRequestScheduleValues(request),
  );
  const [errors, setErrors] = useState<{
    pickupDate: string | null;
    timeSlot: string | null;
  }>({ pickupDate: null, timeSlot: null });
  const [formError, setFormError] = useState<string | null>(null);
  const pending = mutation.isPending;

  const dateId = `schedule-date-${request.id}`;
  const slotId = `schedule-slot-${request.id}`;
  const dateErrorId = errors.pickupDate ? `${dateId}-error` : undefined;
  const slotErrorId = errors.timeSlot ? `${slotId}-error` : undefined;
  const dateHintId = `${dateId}-hint`;
  const slotHintId = `${slotId}-hint`;
  const minDate = dhakaDateString();
  const isReschedule = mode === "reschedule";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);
    const parsed = operatorRequestScheduleFormSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors = { pickupDate: null as string | null, timeSlot: null as string | null };
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "pickupDate" && !nextErrors.pickupDate) {
          nextErrors.pickupDate = issue.message;
        }
        if (field === "timeSlot" && !nextErrors.timeSlot) {
          nextErrors.timeSlot = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }
    if (
      isReschedule &&
      request.schedule &&
      parsed.data.pickupDate === request.schedule.pickupDate &&
      parsed.data.timeSlot === request.schedule.timeSlot
    ) {
      setErrors({
        pickupDate: "Choose a different pickup date or time slot to reschedule.",
        timeSlot: null,
      });
      return;
    }
    setErrors({ pickupDate: null, timeSlot: null });
    try {
      await mutation.mutateAsync({
        id: request.id,
        pickupDate: parsed.data.pickupDate,
        timeSlot: parsed.data.timeSlot,
      });
      const label = operatorScheduleConfirmationLabel({
        pickupDate: parsed.data.pickupDate,
        timeSlot: parsed.data.timeSlot,
      });
      toast.success(
        isReschedule
          ? `Pickup rescheduled for ${label}. The customer has been notified.`
          : `Pickup scheduled for ${label}. The customer has been notified.`,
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
      if (
        caught instanceof ApiError &&
        (caught.status === 409 || caught.code === "REQUEST_NOT_SCHEDULABLE")
      ) {
        // The request moved on or its schedule changed underneath us. The hook
        // refreshes detail/list; close so the fresh state is seen.
        toast.error(
          getApiErrorMessage(
            caught,
            "This request can no longer be scheduled.",
          ),
        );
        onClose();
        return;
      }
      if (caught instanceof ApiError && caught.status === 422) {
        const pickupDateError = operatorRequestFieldError(caught, "pickupDate");
        const timeSlotError = operatorRequestFieldError(caught, "timeSlot");
        if (pickupDateError || timeSlotError) {
          setErrors({
            pickupDate: pickupDateError,
            timeSlot: timeSlotError,
          });
          return;
        }
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't save this pickup schedule. Please try again.",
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
            {isReschedule ? "Reschedule pickup" : "Confirm pickup schedule"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            {isReschedule ? "Pick a new slot" : "Confirm the pickup slot"} for{" "}
            {request.requestNumber}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {isReschedule
              ? "Choose a new pickup date or time slot for this request. The status stays Scheduled and the customer is notified of the change."
              : "Choose the confirmed pickup date and time slot. Saving moves this request to Scheduled and notifies the customer."}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close schedule dialog"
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
          <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <CalendarDaysIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              Preferred: {formatDhakaDate(request.pickup.preferredDate)} ·{" "}
              {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)}
            </span>
          </p>
          <p className="mt-1 text-xs leading-relaxed break-words text-muted-foreground">
            {request.serviceArea.name}, {request.serviceArea.city} ·{" "}
            {request.pickup.addressLine}
          </p>
          {isReschedule && request.schedule ? (
            <p className="mt-2 flex items-start gap-1.5 border-t border-border/70 pt-2 text-xs leading-relaxed text-foreground">
              <ClockIcon
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-primary"
              />
              <span>
                Current schedule:{" "}
                <span className="font-medium">
                  {operatorScheduleLabel(request.schedule)}
                </span>{" "}
                ({pickupTimeSlotWindow(request.schedule.timeSlot)})
              </span>
            </p>
          ) : null}
        </div>

        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2" data-slot="form-field">
            <Label htmlFor={dateId} className="leading-snug">
              Confirmed pickup date
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id={dateId}
              type="date"
              value={values.pickupDate}
              min={minDate}
              onChange={(event) => {
                setValues((current) => ({
                  ...current,
                  pickupDate: event.target.value,
                }));
                if (errors.pickupDate) {
                  setErrors((current) => ({ ...current, pickupDate: null }));
                }
                if (formError) setFormError(null);
              }}
              disabled={pending}
              aria-invalid={errors.pickupDate ? true : undefined}
              aria-describedby={[dateHintId, dateErrorId]
                .filter(Boolean)
                .join(" ")}
              aria-required
              autoFocus
            />
            <p
              id={dateHintId}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              Today or later in Dhaka time.
            </p>
            {errors.pickupDate ? (
              <p
                id={dateErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{errors.pickupDate}</span>
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2" data-slot="form-field">
            <Label htmlFor={slotId} className="leading-snug">
              Pickup time slot
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Select
              value={values.timeSlot}
              onValueChange={(value) => {
                const raw = String(value ?? "");
                if (!isPickupTimeSlot(raw)) return;
                setValues((current) => ({
                  ...current,
                  timeSlot: raw as PickupTimeSlot,
                }));
                if (errors.timeSlot) {
                  setErrors((current) => ({ ...current, timeSlot: null }));
                }
                if (formError) setFormError(null);
              }}
              items={SLOT_LABELS}
              disabled={pending}
            >
              <SelectTrigger
                id={slotId}
                aria-label="Pickup time slot"
                aria-invalid={errors.timeSlot ? true : undefined}
                aria-describedby={[slotHintId, slotErrorId]
                  .filter(Boolean)
                  .join(" ")}
                data-slot="schedule-pickup-slot"
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {PICKUP_TIME_SLOT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p
              id={slotHintId}
              className="text-xs leading-relaxed text-muted-foreground"
            >
              {pickupTimeSlotWindow(values.timeSlot)}
            </p>
            {errors.timeSlot ? (
              <p
                id={slotErrorId}
                role="alert"
                className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{errors.timeSlot}</span>
              </p>
            ) : null}
          </div>
        </div>

        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          <span>
            {isReschedule
              ? "Saving adds a rescheduled entry to the timeline and sends the customer a pickup rescheduled notification."
              : "Saving adds a scheduled entry to the timeline and sends the customer a pickup scheduled notification."}
          </span>
        </p>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="schedule-pickup-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          {isReschedule ? "Keep current slot" : "Cancel"}
        </Dialog.Close>
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending}
          data-slot="schedule-pickup-confirm"
        >
          {pending
            ? isReschedule
              ? "Saving…"
              : "Confirming…"
            : isReschedule
              ? "Save new schedule"
              : "Confirm schedule"}
        </Button>
      </div>
    </form>
  );
}
