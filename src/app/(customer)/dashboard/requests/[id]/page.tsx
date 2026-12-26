import type { Metadata } from "next";
import { CustomerRequestDetailRoute } from "@/components/customer/customer-request-detail";

export const metadata: Metadata = {
  title: "Request details",
  description:
    "Follow one Bin Smart pickup request: items, weights, fees, pickup details, operator, collection, recycling summary and timeline.",
};

export default function CustomerRequestDetailPage() {
  return <CustomerRequestDetailRoute />;
}
