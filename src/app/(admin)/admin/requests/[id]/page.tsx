import type { Metadata } from "next";
import { AdminRequestDetailRoute } from "@/components/admin/admin-request-detail";

export const metadata: Metadata = {
  title: "Request details",
  description:
    "Review one Bin Smart pickup request: customer, pickup details, items, fees, operator, collection, recycling and timeline, with admin review actions.",
};

export default function AdminRequestDetailPage() {
  return <AdminRequestDetailRoute />;
}
