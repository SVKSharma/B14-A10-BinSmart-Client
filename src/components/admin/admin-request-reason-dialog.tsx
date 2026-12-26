"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { BanIcon, CalendarDaysIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  REQUEST_CANCEL_REASON_MAX,
  REQUEST_REJECT_REASON_MAX,
  adminRequestCancelFormSchema,
  adminRequestFieldError,
  adminRequestRejectFormSchema,
  type AdminRequestDetail,
} from "@/lib/admin-requests";
import { formatDhakaDate } from "@/lib/format";
import { pickupTimeSlotLabel } from "@/lib/customer-requests";
import { useCancelAdminRequest, useRejectAdminRequest } from "@/hooks/use-admin-requests";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type RequestReasonMode = "reject" | "cancel";

interface RequestReasonDialogProps {
  request: AdminRequestDetail;
  mode: RequestReasonMode;
}

/**
 * Admin reject / cancel reason dialog. Only rendered while the status allows
 * the action (reject: `REQUESTED`; cancel: `REQUESTED`, `APPROVED` or
 * `SCHEDULED`). Posts only `{ reason }`; the server owns the conditional
 * transition and notifies the customer (and assigned operator on cancel).
 */
export function RequestReasonDialog({ request, mode }: RequestReasonDialogProps) {
  const isReject = mode === "reject";
  const rejectMutation = useRejectAdminRequest();
  const cancelMutation = useCancelAdminRequest();
  const mutation = isReject ? rejectMutation : cancelMutation;
  const [open, setOpen] = useState(false);
  const pending = mutation.isPending;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot={isReject ? "reject-request-trigger" : "admin-cancel-request-trigger"}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10")}
      >
        <BanIcon aria-hidden="true" />
        {isReject ? "Reject request" : "Cancel request"}
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="request-reason-dialog"
            data-mode={mode}
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,640px)] w-[min(95vw,560px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <RequestReasonForm
              request={request}
              mode={mode}
              pending={pending}
              onSubmit={(reason) =>
                mutation.mutateAsync({ id: request.id, reason })
              }
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function RequestReasonForm({
  request,
  mode,
  pending,
  onSubmit,
  onClose,
}: {
  request: AdminRequestDetail;
  mode: RequestReasonMode;
  pending: boolean;
  onSubmit: (reason: string) => Promise<AdminRequestDetail>;
  onClose: () => void;
}) {
  const isReject = mode === "reject";
  const [reason, setReason] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const maxLength = isReject ? REQUEST_REJECT_REASON_MAX : REQUEST_CANCEL_REASON_MAX;
  const reasonId = `${isReject ? "reject" : "admin-cancel"}-reason-${request.id}`;
  const fieldErrorId = fieldError ? `${reasonId}-error` : undefined;
  const hintId = `${reasonId}-hint`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);
    const schema = isReject
      ? adminRequestRejectFormSchema
      : adminRequestCancelFormSchema;
    const parsed = schema.safeParse({ reason });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ??
          (isReject ? "Rejection reason is required." : "Cancellation reason is required."),
      );
      return;
    }
    setFieldError(null);
    try {
      await onSubmit(parsed.data.reason);
      toast.success(
        isReject
          ? `Request ${request.requestNumber} was rejected and the customer was notified.`
          : `Request ${request.requestNumber} was cancelled. The customer${request.operator ? " and assigned operator were" : " was"} notified.`,
      );
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 409) {
        // The request moved on (approved, collected, cancelled, …).
        // The hook refreshes detail/list; close so the fresh status is seen.
        toast.error(
          getApiErrorMessage(
            caught,
            isReject
              ? "Only requests that are still awaiting review can be rejected."
              : "This request can no longer be cancelled.",
          ),
        );
        onClose();
        return;
      }
      if (
        caught instanceof ApiError &&
        (caught.status === 404 || caught.code === "REQUEST_NOT_FOUND")
      ) {
        toast.error("This request no longer exists.");
        onClose();
        return;
      }
      if (caught instanceof ApiError && caught.status === 422) {
        const serverFieldError = adminRequestFieldError(caught, "reason");
        if (serverFieldError) {
          setFieldError(serverFieldError);
          return;
        }
      }
      setFormError(
        getApiErrorMessage(
          caught,
          isReject
            ? "We couldn't reject this request. Please try again."
            : "We couldn't cancel this request. Please try again.",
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
            {isReject ? "Reject request" : "Cancel request"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            {isReject
              ? `Reject ${request.requestNumber}?`
              : `Cancel ${request.requestNumber}?`}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            {isReject
              ? "Rejecting is final for a request that is still awaiting review. The reason is saved on the request and shown to the customer, who is notified once."
              : request.operator
                ? `Cancelling is final and can't be undone. The customer and the assigned operator (${request.operator.name}) are notified with your reason. Cancellation is only possible before collection starts.`
                : "Cancelling is final and can't be undone. The customer is notified with your reason. Cancellation is only possible before collection starts."}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label={
            isReject ? "Close rejection dialog" : "Close cancellation dialog"
          }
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
            <span className="font-medium text-foreground">
              {request.customer.name}
            </span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <CalendarDaysIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            {formatDhakaDate(request.pickup.preferredDate)} ·{" "}
            {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)} ·{" "}
            {request.serviceArea.name}, {request.serviceArea.city}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {request.operator
              ? `Assigned operator: ${request.operator.name}`
              : "No operator assigned."}
          </p>
        </div>

        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="flex flex-col gap-2" data-slot="form-field">
          <Label htmlFor={reasonId} className="leading-snug">
            {isReject ? "Rejection reason" : "Cancellation reason"}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Textarea
            id={reasonId}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (fieldError) setFieldError(null);
              if (formError) setFormError(null);
            }}
            rows={3}
            maxLength={maxLength}
            placeholder={
              isReject
                ? "Explain why this request cannot be accepted, e.g. the area is outside service coverage or the waste category is not accepted."
                : "Explain why this request is being cancelled, e.g. the customer asked us to cancel it or the pickup cannot be completed."
            }
            disabled={pending}
            aria-invalid={fieldError ? true : undefined}
            aria-describedby={[hintId, fieldErrorId].filter(Boolean).join(" ")}
            aria-required
            autoFocus
          />
          <p id={hintId} className="text-xs leading-relaxed text-muted-foreground">
            Required, up to {maxLength} characters. {reason.trim().length} /{" "}
            {maxLength}
          </p>
          {fieldError ? (
            <p
              id={fieldErrorId}
              role="alert"
              className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
            >
              <BanIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{fieldError}</span>
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="request-reason-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          {isReject ? "Keep request" : "Keep request"}
        </Dialog.Close>
        <Button
          type="submit"
          variant="destructive"
          size="sm"
          loading={pending}
          disabled={pending}
          data-slot="request-reason-confirm"
        >
          {pending
            ? isReject
              ? "Rejecting…"
              : "Cancelling…"
            : isReject
              ? "Reject request"
              : "Cancel request"}
        </Button>
      </div>
    </form>
  );
}
