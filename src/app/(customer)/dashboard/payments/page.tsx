import type { Metadata } from "next";
import { CustomerPaymentsManager } from "@/components/customer/customer-payments-manager";

export const metadata: Metadata = {
  title: "Payment history",
  description:
    "Review your Bin Smart payment attempts, transaction IDs, amounts, methods and server-verified payment statuses.",
};

export default function CustomerPaymentsPage() {
  return <CustomerPaymentsManager />;
}
