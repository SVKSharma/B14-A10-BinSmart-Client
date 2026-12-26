import type { Metadata } from "next";
import { OperatorRequestsManager } from "@/components/operator/operator-requests-manager";

export const metadata: Metadata = {
  title: "Assigned requests",
  description:
    "Search, filter and open the Bin Smart pickup requests assigned to you, then confirm or reschedule each pickup slot.",
};

export default function OperatorRequestsPage() {
  return <OperatorRequestsManager />;
}
