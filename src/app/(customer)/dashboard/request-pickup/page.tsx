import type { Metadata } from "next";
import { RequestPickupWizard } from "@/components/customer/request-pickup-wizard";

export const metadata: Metadata = {
  title: "Request pickup",
  description:
    "Create a waste pickup request with live categories, estimated pricing and your preferred collection window.",
};

export default function RequestPickupPage() {
  return <RequestPickupWizard />;
}
