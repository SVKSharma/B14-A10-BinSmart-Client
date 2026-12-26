"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowUpRightIcon,
  CircleAlertIcon,
  EyeIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  formatDhakaDateTime,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  formatPaymentMethod,
  paymentFailureMessage,
  paymentReviewMessage,
  type CustomerPaymentDetail,
  type CustomerPaymentSummary,
} from "@/lib/payments";
import { useCustomerPayment } from "@/hooks/use-payments";
import { FormAlert } from "@/components/auth/form-alert";
import { PaymentAttemptStatusBadge } from "@/components/customer/payment-badges";
import { PaymentAttemptTimeline } from "@/components/customer/payment-timeline";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface PaymentDetailDialogProps {
  payment: CustomerPaymentSummary;
  /** `icon` renders the desktop table action; `button` the mobile card action. */
  triggerVariant?: "icon" | "button";
  className?: string;
}

function DetailItem({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5",
        className,
      )}
    >
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm leading-relaxed break-words text-foreground">
        {children}
      </dd>
    </div>
  );
}

function statusNote(payment: CustomerPaymentDetail): string | null {
  switch (payment.status) {
    case "PENDING":
      return "Still waiting for server verification from the payment gateway. Open the request and use Pay Now to resume the same checkout, or refresh this dialog after completing payment.";
    case "FAILED":
    case "CANCELLED":
      return "This attempt did not mark your request as paid. Open the request to start a new payment attempt for the same confirmed final fee.";
    case "NEEDS_REVIEW":
      return "This payment is locked for manual review and your request is not marked paid. Please don't try to pay again until our team resolves it.";
    case "SUCCESS":
      return "Payment was verified by the server and your request is marked paid. A confirmation notification is in your account.";
    default:
      return null;
  }
}

/**
 * Payment history "View details" dialog. Fetches the own attempt detail
 * (including attempt timeline and any review reason) on open from
 * `GET /api/customer/payments/:id`; never exposes checkout URLs, gateway
 * sessions or raw provider payloads.
 */
export function PaymentDetailDialog({
  payment,
  triggerVariant = "icon",
  className,
}: PaymentDetailDialogProps) {
  const [open, setOpen] = useState(false);
  const query = useCustomerPayment(payment.id, { enabled: open });
  const detail = query.data ?? null;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        data-slot={
          triggerVariant === "icon"
            ? "customer-payment-row-view"
            : "customer-payment-card-view"
        }
        data-payment-id={payment.id}
        aria-label={
          triggerVariant === "icon"
            ? `View payment details for ${payment.requestNumber}`
            : undefined
        }
        className={cn(
          triggerVariant === "icon"
            ? buttonVariants({ variant: "outline", size: "icon-sm" })
            : buttonVariants({ variant: "outline", size: "sm" }),
          className,
        )}
      >
        <EyeIcon aria-hidden="true" />
        {triggerVariant === "button" ? "View details" : null}
      </Dialog.Trigger>

      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="payment-detail-dialog"
            data-payment-id={payment.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,760px)] w-[min(95vw,680px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-6 sm:py-5">
              <div className="min-w-0">
                <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                  Payment details
                </p>
                <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] break-words text-balance">
                  {payment.requestNumber}
                </Dialog.Title>
                <Dialog.Description className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  The server-verified record for this payment attempt. Raw
                  gateway payloads, card details and checkout links are never
                  stored or shown here.
                </Dialog.Description>
              </div>
              <Dialog.Close
                aria-label="Close payment details"
                className={cn(
                  buttonVariants({ variant: "outline", size: "icon-sm" }),
                  "shrink-0 rounded-full",
                )}
              >
                <XIcon aria-hidden="true" />
              </Dialog.Close>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
              {query.isPending && !detail ? (
                <div
                  role="status"
                  aria-label="Loading payment details"
                  className="space-y-3"
                >
                  <Skeleton className="h-24 w-full rounded-2xl" />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Skeleton className="h-16 w-full rounded-xl" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                    <Skeleton className="h-16 w-full rounded-xl" />
                  </div>
                  <Skeleton className="h-44 w-full rounded-2xl" />
                  <span className="sr-only">Loading payment details…</span>
                </div>
              ) : !detail && query.isError ? (
                (() => {
                  const notFound =
                    query.error instanceof ApiError &&
                    query.error.status === 404;
                  return (
                    <FormAlert tone="error">
                      <p>
                        {notFound
                          ? "This payment attempt doesn't exist or isn't available to your account."
                          : "We couldn't load this payment's details."}
                      </p>
                      {!notFound ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {getApiErrorMessage(
                            query.error,
                            "Please check your connection and try again.",
                          )}
                        </p>
                      ) : null}
                      {!notFound ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          className="mt-2"
                          onClick={() => void query.refetch()}
                          loading={query.isFetching}
                        >
                          {!query.isFetching ? (
                            <RotateCcwIcon aria-hidden="true" />
                          ) : null}
                          Try again
                        </Button>
                      ) : null}
                    </FormAlert>
                  );
                })()
              ) : detail ? (
                <div className="space-y-4" data-slot="payment-detail-content">
                  <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                          Amount
                        </p>
                        <p className="mt-0.5 font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                          {formatTakaFromPoisha(detail.amountPoisha)}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {detail.currency} · {detail.providerLabel}
                        </p>
                      </div>
                      <PaymentAttemptStatusBadge status={detail.status} />
                    </div>
                  </div>

                  {query.isError ? (
                    <FormAlert tone="error">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          We couldn&apos;t refresh this payment. Showing the
                          last loaded details.
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => void query.refetch()}
                          loading={query.isFetching}
                        >
                          {!query.isFetching ? (
                            <RefreshCwIcon aria-hidden="true" />
                          ) : null}
                          Try again
                        </Button>
                      </span>
                    </FormAlert>
                  ) : null}

                  <dl className="grid gap-2.5 sm:grid-cols-2">
                    <DetailItem label="Request number">
                      <Link
                        href={`/dashboard/requests/${detail.requestId}`}
                        onClick={() => setOpen(false)}
                        className="metric inline-flex items-center gap-1 rounded-sm font-semibold text-foreground underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {detail.requestNumber}
                        <ArrowUpRightIcon
                          aria-hidden="true"
                          className="size-3.5"
                        />
                      </Link>
                    </DetailItem>
                    <DetailItem label="Transaction ID">
                      <span className="metric block text-xs break-all">
                        {detail.tranId}
                      </span>
                    </DetailItem>
                    <DetailItem label="Payment method">
                      {formatPaymentMethod(detail.method)}
                    </DetailItem>
                    <DetailItem label="Provider">
                      {detail.providerLabel}
                    </DetailItem>
                    <DetailItem label="Created">
                      <span className="metric text-xs">
                        {formatDhakaDateTime(detail.createdAt)}
                      </span>
                    </DetailItem>
                    <DetailItem label="Verified">
                      <span className="metric text-xs">
                        {detail.verifiedAt
                          ? formatDhakaDateTime(detail.verifiedAt)
                          : "Not verified yet"}
                      </span>
                    </DetailItem>
                    <DetailItem label="Last updated" className="sm:col-span-2">
                      <span className="metric text-xs">
                        {formatDhakaDateTime(detail.updatedAt)}
                      </span>
                    </DetailItem>
                  </dl>

                  {detail.failureCode ? (
                    <FormAlert tone="error">
                      <p className="text-sm font-medium">Failure reason</p>
                      <p className="mt-0.5">
                        {paymentFailureMessage(detail.failureCode)}
                      </p>
                      <p className="metric mt-1 text-[11px] text-muted-foreground">
                        Reference: {detail.failureCode}
                      </p>
                    </FormAlert>
                  ) : null}

                  {detail.reviewReason ? (
                    <FormAlert tone="info">
                      <p className="text-sm font-medium">
                        Needs manual review
                      </p>
                      <p className="mt-0.5">
                        {paymentReviewMessage(detail.reviewReason)}
                      </p>
                      <p className="metric mt-1 text-[11px] text-muted-foreground">
                        Reference: {detail.reviewReason}
                      </p>
                    </FormAlert>
                  ) : null}

                  {statusNote(detail) ? (
                    <p className="flex items-start gap-2 rounded-xl bg-muted/45 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5">
                      <CircleAlertIcon
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      <span>{statusNote(detail)}</span>
                    </p>
                  ) : null}

                  <section className="rounded-2xl border border-border/70 px-4 py-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-foreground">
                        Attempt timeline
                      </h3>
                      {query.isFetching ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <RefreshCwIcon
                            aria-hidden="true"
                            className="size-3.5 animate-spin motion-reduce:animate-none"
                          />
                          Refreshing…
                        </span>
                      ) : (
                        <span className="metric text-xs text-muted-foreground">
                          {detail.timeline.length} event
                          {detail.timeline.length === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                    <PaymentAttemptTimeline timeline={detail.timeline} />
                  </section>
                </div>
              ) : null}
            </div>

            <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
              <Dialog.Close
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                )}
              >
                Close
              </Dialog.Close>
              <Link
                href={`/dashboard/requests/${payment.requestId}`}
                onClick={() => setOpen(false)}
                data-slot="payment-detail-open-request"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                View request
                <ArrowUpRightIcon aria-hidden="true" />
              </Link>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}
