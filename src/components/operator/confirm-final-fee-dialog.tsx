"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  CircleDollarSignIcon,
  InfoIcon,
  LockIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import type { OperatorRequestDetail } from "@/lib/operator-requests";
import { estimateLineFeePoisha } from "@/lib/customer-requests";
import {
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import { useConfirmOperatorFinalFee } from "@/hooks/use-operator-requests";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";

interface ConfirmFinalFeeDialogProps {
  request: OperatorRequestDetail;
}

/**
 * Confirms the server-calculated final fee while the request is `COLLECTED`.
 * Shows the saved actual weights, unit prices and line fees read-only — there
 * are no amount inputs. Confirming moves the request to `AWAITING_PAYMENT`,
 * locks the weights/fee and notifies the customer to pay.
 */
export function ConfirmFinalFeeDialog({ request }: ConfirmFinalFeeDialogProps) {
  const confirmMutation = useConfirmOperatorFinalFee();
  const [open, setOpen] = useState(false);
  const pending = confirmMutation.isPending;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot="confirm-final-fee-trigger"
        className={cn(buttonVariants({ variant: "default", size: "sm" }), "h-10")}
      >
        <CircleDollarSignIcon aria-hidden="true" />
        Confirm final fee
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="confirm-final-fee-dialog"
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,680px)] w-[min(95vw,540px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <ConfirmFinalFeeForm
              request={request}
              mutation={confirmMutation}
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function ConfirmFinalFeeForm({
  request,
  mutation,
  onClose,
}: {
  request: OperatorRequestDetail;
  mutation: ReturnType<typeof useConfirmOperatorFinalFee>;
  onClose: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const pending = mutation.isPending;
  const missingWeights = request.items.some(
    (item) => item.actualGrams === null,
  );
  const finalFeePoisha = request.finalFeePoisha;
  const totalActualGrams = request.items.reduce(
    (total, item) => total + (item.actualGrams ?? 0),
    0,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || missingWeights || finalFeePoisha === null) return;
    setFormError(null);
    try {
      const updated = await mutation.mutateAsync({ id: request.id });
      toast.success(
        `Final fee confirmed at ${formatTakaFromPoisha(updated.finalFeePoisha)}. The customer has been notified to pay.`,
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
        (caught.status === 409 || caught.code === "REQUEST_NOT_CONFIRMABLE")
      ) {
        toast.error(
          getApiErrorMessage(
            caught,
            "This request changed and its final fee can no longer be confirmed. Refresh to see its latest state.",
          ),
        );
        onClose();
        return;
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't confirm this final fee. Please try again.",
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
            Confirm final fee
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            Confirm the final amount for {request.requestNumber}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Check the recorded weights and server-calculated fee. Confirming
            moves this request to Awaiting payment and notifies the customer.
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close confirm final fee dialog"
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
        {missingWeights || finalFeePoisha === null ? (
          <FormAlert tone="error">
            Record an actual weight for every waste category before confirming
            the final fee.
          </FormAlert>
        ) : null}

        <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
          <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Final collection fee
          </p>
          <p
            data-slot="confirm-final-fee-amount"
            className="mt-0.5 font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums text-foreground"
          >
            {finalFeePoisha === null
              ? "—"
              : formatTakaFromPoisha(finalFeePoisha)}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Calculated by the server from actual collected weight × saved unit
            price for each category. Total collected weight:{" "}
            <span className="metric font-medium text-foreground">
              {formatKgFromGrams(totalActualGrams)}
            </span>
            .
          </p>
        </div>

        <ul className="space-y-2">
          {request.items.map((item) => {
            const lineFee =
              item.actualLineFeePoisha ??
              (item.actualGrams === null
                ? null
                : estimateLineFeePoisha(
                    item.actualGrams,
                    item.unitPricePoishaPerKg,
                  ));
            return (
              <li
                key={item.id}
                data-slot="confirm-final-fee-item"
                className="rounded-xl border border-border/70 px-3.5 py-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="text-sm font-medium break-words text-foreground">
                    {item.category.name}
                  </p>
                  <p className="metric text-sm font-semibold whitespace-nowrap text-foreground">
                    {lineFee === null ? "—" : formatTakaFromPoisha(lineFee)}
                  </p>
                </div>
                <p className="metric mt-0.5 text-xs text-muted-foreground">
                  {item.actualGrams === null
                    ? "Actual weight missing"
                    : `${formatKgFromGrams(item.actualGrams)} × ${formatTakaFromPoisha(item.unitPricePoishaPerKg)} / kg`}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="rounded-xl bg-muted/45 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5">
          <p className="flex items-start gap-1.5">
            <LockIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              After confirmation, the actual weights and final fee are locked
              and can no longer be edited. If a weight is wrong, cancel and use
              Edit collection first.
            </span>
          </p>
          <p className="mt-1.5 flex items-start gap-1.5">
            <InfoIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              Confirming adds a final-fee entry to the timeline and sends the
              customer a final fee ready notification with this amount.
            </span>
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="confirm-final-fee-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Back
        </Dialog.Close>
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending || missingWeights || finalFeePoisha === null}
          data-slot="confirm-final-fee-submit"
        >
          {pending ? "Confirming…" : "Confirm final fee"}
        </Button>
      </div>
    </form>
  );
}
