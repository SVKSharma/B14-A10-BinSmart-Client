import type { Metadata } from "next";
import { OperatorRequestDetailRoute } from "@/components/operator/operator-request-detail";

export const metadata: Metadata = {
  title: "Assigned request details",
  description:
    "Open one Bin Smart pickup request assigned to you: customer and pickup details, confirmed schedule, waste categories, fees and timeline, with confirm and reschedule actions.",
};

export default function OperatorRequestDetailPage() {
  return <OperatorRequestDetailRoute />;
}
