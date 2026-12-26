import type { Metadata } from "next";
import { OperatorRecyclingDetailRoute } from "@/components/operator/operator-recycling-detail";

export const metadata: Metadata = {
  title: "Recycling details",
  description:
    "Record recyclable and non-recyclable weights, choose an active recycling centre and complete one Bin Smart pickup request assigned to you.",
};

export default function OperatorRecyclingDetailPage() {
  return <OperatorRecyclingDetailRoute />;
}
