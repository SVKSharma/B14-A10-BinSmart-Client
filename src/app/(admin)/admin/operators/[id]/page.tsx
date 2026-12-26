import type { Metadata } from "next";
import { AdminOperatorDetailRoute } from "@/components/admin/operator-detail";

export const metadata: Metadata = {
  title: "Operator details",
  description:
    "Review one Bin Smart operator's profile, assignment totals and recent assigned requests.",
};

export default function AdminOperatorDetailPage() {
  return <AdminOperatorDetailRoute />;
}
