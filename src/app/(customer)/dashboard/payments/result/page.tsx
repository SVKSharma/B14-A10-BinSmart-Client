import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResultView } from "@/components/customer/payment-result";

export const metadata: Metadata = {
  title: "Payment result",
  description:
    "Server-verified status of your Bin Smart payment attempt after returning from the payment gateway.",
};

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" role="status" aria-label="Loading payment result">
          <div className="h-20 w-full rounded-2xl bg-muted" />
          <div className="h-40 w-full rounded-2xl bg-muted" />
          <span className="sr-only">Loading payment result…</span>
        </div>
      }
    >
      <PaymentResultView />
    </Suspense>
  );
}
