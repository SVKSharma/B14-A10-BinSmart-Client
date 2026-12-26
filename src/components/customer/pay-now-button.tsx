"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  CreditCardIcon,
  InfoIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { formatTakaFromPoisha } from "@/lib/format";
import type { CustomerRequestDetail } from "@/lib/customer-requests";
import { isHttpsCheckoutUrl } from "@/lib/payments";
import { useStartCustomerPayment } from "@/hooks/use-payments";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";

interface PayNowButtonProps {
  request: CustomerRequestDetail;
}

function isPayable(request: CustomerRequestDetail): boolean {
  return (
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID" &&
    typeof request.finalFeePoisha === "number" &&
    request.finalFeePoisha > 0
  );
}

interface PayNowError {
  message: string;
  code: string | null;
  review: boolean;
}

/**
 * Customer Pay Now action for a request awaiting payment.
 *
 * Calls `POST /api/customer/requests/:id/pay` with an empty body; the server
 * fixes the amount from `finalFeePoisha`, reuses a single open checkout and
 * returns the hosted HTTPS checkout URL. The browser only redirects — the
 * request is never marked paid here and the redirect/return URL is untrusted.
 * Re-clicking while `paymentStatus` is PENDING resumes the same checkout (or
 * gets `409 PAYMENT_ALREADY_PAID` once the server has verified payment).
 */
export function PayNowButton({ request }: PayNowButtonProps) {
  const mutation = useStartCustomerPayment();
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<PayNowError | null>(null);

  if (!isPayable(request)) return null;

  const busy = mutation.isPending || redirecting;
  const resuming = request.paymentStatus === "PENDING";

  async function handlePay() {
    if (busy) return;
    setError(null);
    try {
      const checkout = await mutation.mutateAsync(request.id);
      if (!isHttpsCheckoutUrl(checkout.checkoutUrl)) {
        setError({
          message:
            "The payment gateway returned an invalid checkout link. Please try again.",
          code: null,
          review: false,
        });
        return;
      }
      setRedirecting(true);
      window.location.assign(checkout.checkoutUrl);
    } catch (caught) {
      setRedirecting(false);
      if (caught instanceof ApiError) {
        if (caught.code === "PAYMENT_ALREADY_PAID") {
          setError({
            message:
              "This request has already been paid. We refreshed the request so you can see the latest server-verified status.",
            code: caught.code,
            review: false,
          });
          return;
        }
        if (caught.code === "PAYMENT_UNDER_REVIEW") {
          setError({
            message:
              "A payment for this request is under review, so a new checkout can't be started yet. Please don't retry until our team resolves it.",
            code: caught.code,
            review: true,
          });
          return;
        }
        if (caught.code === "PAYMENT_NOT_CONFIGURED") {
          setError({
            message:
              "Online payment isn't available right now. Please try again later or contact support.",
            code: caught.code,
            review: false,
          });
          return;
        }
      }
      setError({
        message: getApiErrorMessage(
          caught,
          "We couldn't start the secure checkout. Please try again.",
        ),
        code: caught instanceof ApiError ? caught.code : null,
        review: false,
      });
    }
  }

  return (
    <div data-slot="pay-now" className="space-y-2.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Button
          type="button"
          size="sm"
          className="h-10 w-full sm:w-auto"
          loading={busy}
          disabled={busy}
          onClick={() => void handlePay()}
          data-slot="pay-now-button"
          data-request-id={request.id}
          data-payment-status={request.paymentStatus}
        >
          {!busy ? <CreditCardIcon aria-hidden="true" /> : null}
          Pay Now
        </Button>
        <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheckIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          <span>
            Secure SSLCommerz sandbox checkout for{" "}
            <span className="metric font-medium text-foreground">
              {formatTakaFromPoisha(request.finalFeePoisha)}
            </span>
            . You&apos;ll be redirected to pay and returned here for
            server-verified status.
          </span>
        </p>
      </div>

      {resuming ? (
        <p
          data-slot="pay-now-resume-hint"
          className="flex items-start gap-1.5 rounded-xl bg-muted/45 px-3 py-2 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5"
        >
          <InfoIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          <span>
            You already have a checkout in progress. Pay Now resumes the same
            secure checkout; if payment was already verified, we refresh this
            request&apos;s real status instead of opening another charge.
          </span>
        </p>
      ) : null}

      {error ? (
        <FormAlert tone="error">
          <p data-slot="pay-now-error">{error.message}</p>
          {error.code ? (
            <p className="metric mt-1 text-[11px] text-muted-foreground">
              Reference: {error.code}
            </p>
          ) : null}
          {error.review ? (
            <Link
              href="/dashboard/payments"
              className={cn(
                "mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary underline underline-offset-4 outline-none hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              View payment history
              <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
          ) : null}
        </FormAlert>
      ) : null}
    </div>
  );
}
