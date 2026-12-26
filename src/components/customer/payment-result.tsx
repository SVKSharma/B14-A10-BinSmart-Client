"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRightIcon,
  ChevronLeftIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  HourglassIcon,
  InfoIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  ShieldAlertIcon,
  WalletIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatDhakaDateTime,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  formatPaymentMethod,
  getPaymentAttemptStatusMeta,
  paymentEventDate,
  paymentEventDateLabel,
  paymentFailureMessage,
  paymentReviewMessage,
  type CustomerPaymentDetail,
} from "@/lib/payments";
import { useCustomerPaymentResult } from "@/hooks/use-payments";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import type { StatusTone } from "@/components/ui/status-badge";
import { PaymentAttemptStatusBadge } from "@/components/customer/payment-badges";
import { PaymentAttemptTimeline } from "@/components/customer/payment-timeline";

interface ResultCopy {
  title: string;
  description: string;
  heroTitle: string;
  heroBody: string;
  tone: StatusTone;
  icon: LucideIcon;
}

const HERO_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-muted text-foreground ring-border",
  success: "bg-primary/10 text-primary ring-primary/25",
  warning: "bg-clay/15 text-foreground ring-clay/40",
  danger: "bg-destructive/10 text-destructive ring-destructive/25",
  info: "bg-sky/30 text-foreground ring-sky/50",
  signal: "bg-signal text-signal-foreground ring-transparent",
};

function resultCopy(payment: CustomerPaymentDetail): ResultCopy {
  const failure = paymentFailureMessage(payment.failureCode);
  const review = paymentReviewMessage(payment.reviewReason);
  const requestNumber = payment.requestNumber;

  switch (payment.status) {
    case "SUCCESS":
      return {
        title: "Payment confirmed",
        description: `Payment attempt ${payment.tranId} was verified by Bin Smart's server for request ${requestNumber}.`,
        heroTitle: "Payment verified and confirmed.",
        heroBody: `Bin Smart's server verified this transaction directly with ${payment.providerLabel}. Request ${requestNumber} is marked paid and a confirmation notification has been added to your account.`,
        tone: "success",
        icon: CircleCheckIcon,
      };
    case "FAILED":
      return {
        title: "Payment failed",
        description: `Payment attempt ${payment.tranId} for request ${requestNumber} did not complete.`,
        heroTitle: "This payment attempt failed.",
        heroBody: `${failure ?? "No verified payment was received for this attempt."} Request ${requestNumber} was not marked paid. You can try again from the request page — a new attempt will be created for the same confirmed final fee.`,
        tone: "danger",
        icon: XCircleIcon,
      };
    case "CANCELLED":
      return {
        title: "Payment cancelled",
        description: `Checkout for payment attempt ${payment.tranId} was cancelled before payment completed.`,
        heroTitle: "This checkout was cancelled.",
        heroBody: `The checkout was closed before a payment completed, so request ${requestNumber} was not marked paid. You can start a new payment attempt from the request page whenever you're ready.`,
        tone: "neutral",
        icon: CircleAlertIcon,
      };
    case "NEEDS_REVIEW":
      return {
        title: "Payment needs review",
        description: `Payment attempt ${payment.tranId} for request ${requestNumber} is flagged for manual review.`,
        heroTitle: "This payment needs a manual review.",
        heroBody: `${review ?? "We couldn't confirm this transaction automatically."} Request ${requestNumber} is not marked paid, and this attempt is locked while our team reviews it. Please don't try to pay again until it is resolved.`,
        tone: "danger",
        icon: ShieldAlertIcon,
      };
    case "PENDING":
    default:
      return {
        title: "Confirming your payment",
        description: `Checking payment attempt ${payment.tranId} with Bin Smart's server. This page refreshes automatically until verification finishes.`,
        heroTitle: "We're checking your payment with the server.",
        heroBody: `Returning from the gateway doesn't mark a payment paid on its own. We verify the transaction directly with ${payment.providerLabel}; this page refreshes automatically while we wait. If you already completed checkout, there's nothing else to do and you shouldn't start another payment.`,
        tone: "warning",
        icon: HourglassIcon,
      };
  }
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

function ResultLoading({ header }: { header: ReactNode }) {
  return (
    <div data-slot="payment-result" className="space-y-6">
      {header}
      <div
        role="status"
        aria-label="Checking payment status"
        className="space-y-4"
      >
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
          <Skeleton className="h-64 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
        <span className="sr-only">Checking your payment with the server…</span>
      </div>
    </div>
  );
}

/**
 * Payment result page at `/dashboard/payments/result`.
 *
 * The only thing read from the URL is the opaque `paymentId` of our own
 * attempt; every status, amount and reason comes from the authenticated
 * `GET /api/customer/payments/:id` response. While the server reports PENDING
 * the query polls every 3 seconds; any other query parameter (for example
 * `status=success`) is ignored and can never make this page show Paid.
 */
export function PaymentResultView() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const rawPaymentId = (searchParams.get("paymentId") ?? "").trim();
  const paymentId = rawPaymentId.length > 0 ? rawPaymentId : null;
  const query = useCustomerPaymentResult(paymentId);

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];
  const headerEyebrow = (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", accent.railMarker)}
      />
      {navConfig.workspaceLabel} · Payments
    </span>
  );
  const backToPayments = (
    <Link
      href="/dashboard/payments"
      data-slot="payment-result-back"
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-10")}
    >
      <ChevronLeftIcon aria-hidden="true" />
      Payment history
    </Link>
  );
  const refreshButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-10"
      onClick={() => void query.refetch()}
      data-slot="payment-result-refresh"
    >
      <RefreshCwIcon aria-hidden="true" />
      Refresh status
    </Button>
  );

  if (!paymentId) {
    return (
      <div
        data-slot="payment-result"
        data-state="missing"
        className="space-y-6"
      >
        <PageHeader
          eyebrow={headerEyebrow}
          title="Payment result"
          description="We couldn't tell which payment attempt to check."
          actions={backToPayments}
        />
        <EmptyState
          icon={<SearchXIcon aria-hidden="true" />}
          title="No payment reference in this link"
          description="Open your payment history to see the server-verified status of every payment attempt on your account, or open a request that is awaiting payment to start checkout."
          action={
            <>
              <Link
                href="/dashboard/payments"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                <WalletIcon aria-hidden="true" />
                Payment history
              </Link>
              <Link
                href="/dashboard/requests"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                My requests
              </Link>
            </>
          }
        />
      </div>
    );
  }

  if (query.isPending && !query.data) {
    return (
      <ResultLoading
        header={
          <PageHeader
            eyebrow={headerEyebrow}
            title="Payment result"
            description="Checking this payment attempt with Bin Smart's server…"
            actions={
              <>
                {refreshButton}
                {backToPayments}
              </>
            }
          />
        }
      />
    );
  }

  if (!query.data) {
    const notFound =
      query.error instanceof ApiError && query.error.status === 404;
    return (
      <div
        data-slot="payment-result"
        data-state={notFound ? "not-found" : "error"}
        className="space-y-6"
      >
        <PageHeader
          eyebrow={headerEyebrow}
          title={notFound ? "Payment not found" : "Payment result"}
          description={
            notFound
              ? "This payment attempt doesn't exist or isn't available to your account."
              : "We couldn't check this payment attempt with the server."
          }
          actions={backToPayments}
        />
        {notFound ? (
          <EmptyState
            icon={<SearchXIcon aria-hidden="true" />}
            title="We couldn't find that payment"
            description="It may belong to another customer, or the link may be out of date. Open your payment history to see your own payment attempts and their verified statuses."
            action={
              <Link
                href="/dashboard/payments"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                <WalletIcon aria-hidden="true" />
                Back to payment history
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={
              <CircleAlertIcon
                aria-hidden="true"
                className="text-destructive"
              />
            }
            title="We couldn't check this payment"
            description={getApiErrorMessage(
              query.error,
              "Please check your connection and try again.",
            )}
            action={
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void query.refetch()}
                  loading={query.isFetching}
                >
                  {!query.isFetching ? (
                    <RotateCcwIcon aria-hidden="true" />
                  ) : null}
                  Try again
                </Button>
                <Link
                  href="/dashboard/payments"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                  )}
                >
                  Payment history
                </Link>
              </>
            }
          />
        )}
      </div>
    );
  }

  const payment = query.data;
  const copy = resultCopy(payment);
  const HeroIcon = copy.icon;
  const statusMeta = getPaymentAttemptStatusMeta(payment.status);
  const reviewMessage = paymentReviewMessage(payment.reviewReason);

  return (
    <div
      data-slot="payment-result"
      data-state={payment.status}
      data-payment-id={payment.id}
      data-request-id={payment.requestId}
      className="space-y-6"
    >
      <PageHeader
        eyebrow={headerEyebrow}
        title={copy.title}
        description={copy.description}
        actions={
          <>
            {refreshButton}
            {backToPayments}
          </>
        }
      />

      <FormAlert tone="info">
        <span className="flex items-start gap-2">
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <span>
            This status is read from Bin Smart&apos;s server-verified payment
            record. A browser redirect or URL parameter can never mark a
            payment as paid.
          </span>
        </span>
      </FormAlert>

      {query.isError ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh this payment. Showing the last loaded
              server status.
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

      <Card size="sm" data-slot="payment-result-hero">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full ring-1",
              HERO_TONE_CLASSES[copy.tone],
            )}
          >
            <HeroIcon className="size-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <PaymentAttemptStatusBadge status={payment.status} />
              {payment.status === "PENDING" ? (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  <Spinner
                    label="Checking payment status"
                    className="size-3.5"
                  />
                  Checking automatically…
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  {statusMeta.description}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground">
              {copy.heroTitle}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {copy.heroBody}
            </p>

            {payment.status === "NEEDS_REVIEW" && payment.reviewReason ? (
              <p className="metric text-xs text-muted-foreground">
                Review reference:{" "}
                <span className="text-foreground">
                  {payment.reviewReason}
                </span>
                {reviewMessage ? ` · ${reviewMessage}` : ""}
              </p>
            ) : null}

            <dl className="flex flex-wrap items-end gap-x-8 gap-y-3 pt-1">
              <div>
                <dt className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Amount
                </dt>
                <dd className="font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                  {formatTakaFromPoisha(payment.amountPoisha)}
                </dd>
                <dd className="mt-0.5 text-xs text-muted-foreground">
                  {payment.currency} · {payment.providerLabel}
                </dd>
              </div>
              <div>
                <dt className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Request
                </dt>
                <dd className="mt-1">
                  <Link
                    href={`/dashboard/requests/${payment.requestId}`}
                    className="metric inline-flex items-center gap-1 rounded-sm font-display text-lg font-semibold text-foreground underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {payment.requestNumber}
                    <ArrowUpRightIcon
                      aria-hidden="true"
                      className="size-4"
                    />
                  </Link>
                </dd>
              </div>
            </dl>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <Card size="sm" data-slot="payment-result-details">
          <CardHeader>
            <CardTitle className="font-display text-lg font-semibold">
              Payment details
            </CardTitle>
            <CardDescription>
              Stored record for this checkout attempt. Gateway payloads, card
              details and checkout links are never shown here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-2.5 sm:grid-cols-2">
              <DetailItem label="Request number">
                <Link
                  href={`/dashboard/requests/${payment.requestId}`}
                  className="metric inline-flex items-center gap-1 rounded-sm font-semibold text-foreground underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {payment.requestNumber}
                  <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                </Link>
              </DetailItem>
              <DetailItem label="Transaction ID">
                <span className="metric block text-xs break-all">
                  {payment.tranId}
                </span>
              </DetailItem>
              <DetailItem label="Provider">{payment.providerLabel}</DetailItem>
              <DetailItem label="Payment method">
                {formatPaymentMethod(payment.method)}
              </DetailItem>
              <DetailItem label="Status">
                <PaymentAttemptStatusBadge status={payment.status} />
              </DetailItem>
              <DetailItem label="Amount">
                <span className="metric font-medium">
                  {formatTakaFromPoisha(payment.amountPoisha)}
                </span>{" "}
                <span className="metric text-xs text-muted-foreground">
                  {payment.currency}
                </span>
              </DetailItem>
              <DetailItem label={paymentEventDateLabel(payment)}>
                <span className="metric text-xs">
                  {formatDhakaDateTime(paymentEventDate(payment))}
                </span>
              </DetailItem>
              <DetailItem label="Verified at">
                <span className="metric text-xs">
                  {payment.verifiedAt
                    ? formatDhakaDateTime(payment.verifiedAt)
                    : "Not verified yet"}
                </span>
              </DetailItem>
              <DetailItem label="Last updated" className="sm:col-span-2">
                <span className="metric text-xs">
                  {formatDhakaDateTime(payment.updatedAt)}
                </span>
              </DetailItem>
            </dl>

            {payment.failureCode ? (
              <FormAlert tone="error" className="mt-3.5">
                <p className="text-sm font-medium">Failure reason</p>
                <p className="mt-0.5">
                  {paymentFailureMessage(payment.failureCode)}
                </p>
                <p className="metric mt-1 text-[11px] text-muted-foreground">
                  Reference: {payment.failureCode}
                </p>
              </FormAlert>
            ) : null}

            {payment.reviewReason ? (
              <FormAlert tone="info" className="mt-3.5">
                <p className="text-sm font-medium">Review reason</p>
                <p className="mt-0.5">{reviewMessage}</p>
                <p className="metric mt-1 text-[11px] text-muted-foreground">
                  Reference: {payment.reviewReason}
                </p>
              </FormAlert>
            ) : null}
          </CardContent>
        </Card>

        <Card size="sm" data-slot="payment-result-timeline">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <CardTitle className="font-display text-lg font-semibold">
                  Attempt timeline
                </CardTitle>
                <CardDescription>
                  Events recorded by the server for this payment attempt, oldest
                  first.
                </CardDescription>
              </div>
              <span className="metric rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {payment.timeline.length} event
                {payment.timeline.length === 1 ? "" : "s"}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <PaymentAttemptTimeline timeline={payment.timeline} />
          </CardContent>
        </Card>
      </div>

      <Card size="sm" data-slot="payment-result-next">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground sm:max-w-xl">
            <ClockIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>
              {payment.status === "PENDING"
                ? "You can keep this page open while we check, or come back later from your payment history. Status updates automatically."
                : payment.status === "NEEDS_REVIEW"
                  ? "Your request stays awaiting payment and this attempt is locked while it is reviewed. Our team will follow up before any further payment."
                  : payment.status === "SUCCESS"
                    ? "You can follow the rest of your request — recycling updates arrive as the operator processes each category."
                    : "Open the request to start a fresh payment attempt for the same confirmed final fee, or review your payment history."}
            </span>
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {payment.status === "FAILED" || payment.status === "CANCELLED" ? (
              <Link
                href={`/dashboard/requests/${payment.requestId}`}
                data-slot="payment-result-retry"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                Try payment again
                <ArrowUpRightIcon aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={`/dashboard/requests/${payment.requestId}`}
                data-slot="payment-result-request"
                className={cn(
                  buttonVariants({
                    variant:
                      payment.status === "SUCCESS" ? "default" : "outline",
                    size: "sm",
                  }),
                )}
              >
                View request
                <ArrowUpRightIcon aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/dashboard/payments"
              className={cn(
                buttonVariants({
                  variant:
                    payment.status === "NEEDS_REVIEW" ||
                    payment.status === "PENDING"
                      ? "default"
                      : "outline",
                  size: "sm",
                }),
              )}
            >
              <WalletIcon aria-hidden="true" />
              Payment history
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
