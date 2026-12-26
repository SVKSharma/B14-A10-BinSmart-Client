"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  CircleCheckIcon,
  InfoIcon,
  LockIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import type { OperatorRequestDetail } from "@/lib/operator-requests";
import { formatKgFromGrams } from "@/lib/format";
import { useCompleteOperatorRequest } from "@/hooks/use-operator-recycling";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";

interface CompleteRequestDialogProps {
  request: OperatorRequestDetail;
}

/**
 * Final completion confirmation for a PAID request whose every item has been
 * processed. Completing sets the request COMPLETED, locks every recycling
 * record, adds a timeline entry and notifies the customer; it is irreversible.
 */
export function CompleteRequestDialog({ request }: CompleteRequestDialogProps) {
  const completeMutation = useCompleteOperatorRequest();
  const [open, setOpen] = useState(false);
  const pending = completeMutation.isPending;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot="complete-request-trigger"
        className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-10")}
      >
        <CircleCheckIcon aria-hidden="true" />
        Mark completed
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="complete-request-dialog"
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,680px)] w-[min(95vw,540px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <CompleteRequestForm
              request={request}
              mutation={completeMutation}
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function CompleteRequestForm({
  request,
  mutation,
  onClose,
}: {
  request: OperatorRequestDetail;
  mutation: ReturnType<typeof useCompleteOperatorRequest>;
  onClose: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const pending = mutation.isPending;
  const processedCount = request.items.filter(
    (item) => item.processingStatus === "PROCESSED",
  ).length;
  const recyclableGrams = request.items.reduce(
    (total, item) => total + (item.recyclableGrams ?? 0),
    0,
  );
  const nonRecyclableGrams = request.items.reduce(
    (total, item) => total + (item.nonRecyclableGrams ?? 0),
    0,
  );
  const ready =
    request.status === "PAID" &&
    request.items.length > 0 &&
    processedCount === request.items.length;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !ready) return;
    setFormError(null);
    try {
      await mutation.mutateAsync({ id: request.id });
      toast.success(
        `${request.requestNumber} is completed. The customer has been notified and recycling records are now read-only.`,
      );
      onClose();
    } catch (caught) {
      if (
        caught instanceof ApiError &&
        (caught.status === 404 || caught.status === 409)
      ) {
        toast.error(
          getApiErrorMessage(
            caught,
            "This request changed and can no longer be completed. Refresh to see its latest state.",
          ),
        );
        onClose();
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't complete this request. Please try again.",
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
            Complete request
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            Mark {request.requestNumber} completed?
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Every waste category has recycling recorded. Completing finishes the
            request, locks the recycling records and sends the customer a
            completion notification.
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close complete request dialog"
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
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}
        {!ready ? (
          <FormAlert tone="error">
            Record recycling for every waste category before completing this
            request.
          </FormAlert>
        ) : null}

        <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Processed categories
            </p>
            <span className="metric text-sm font-medium text-foreground">
              {processedCount} / {request.items.length}
            </span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <dt className="text-xs text-muted-foreground">Recyclable</dt>
              <dd className="metric mt-0.5 font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
                {formatKgFromGrams(recyclableGrams)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Non-recyclable</dt>
              <dd className="metric mt-0.5 font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
                {formatKgFromGrams(nonRecyclableGrams)}
              </dd>
            </div>
          </dl>
        </div>

        <ul className="space-y-2">
          {request.items.map((item) => (
            <li
              key={item.id}
              data-slot="complete-request-item"
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-border/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium break-words text-foreground">
                  {item.category.name}
                </p>
                <p className="metric mt-0.5 text-xs text-muted-foreground">
                  {formatKgFromGrams(item.recyclableGrams)} recyclable ·{" "}
                  {formatKgFromGrams(item.nonRecyclableGrams)} non-recyclable
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                <CircleCheckIcon aria-hidden="true" className="size-3.5" />
                Processed
              </span>
            </li>
          ))}
        </ul>

        <div className="rounded-xl bg-muted/45 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5">
          <p className="flex items-start gap-1.5">
            <LockIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              This is final. Once completed, recycling weights, centres and
              notes can no longer be corrected by the operator.
            </span>
          </p>
          <p className="mt-1.5 flex items-start gap-1.5">
            <InfoIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              The customer receives a completion notification and the recycling
              results become visible on their request page and to admin.
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="complete-request-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Back
        </Dialog.Close>
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending || !ready}
          data-slot="complete-request-submit"
        >
          {pending ? "Completing…" : "Complete request"}
        </Button>
      </div>
    </form>
  );
}
