import type { Metadata } from "next";
import { OperatorRecyclingManager } from "@/components/operator/operator-recycling-manager";

export const metadata: Metadata = {
  title: "Recycling",
  description:
    "Record recyclable and non-recyclable outcomes for the paid pickup requests assigned to you and mark fully processed requests completed.",
};

export default function OperatorRecyclingPage() {
  return <OperatorRecyclingManager />;
}
