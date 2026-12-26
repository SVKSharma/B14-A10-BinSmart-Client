import type { Metadata } from "next";
import { AdminRequestsManager } from "@/components/admin/admin-requests-manager";

export const metadata: Metadata = {
  title: "Requests",
  description:
    "Search, filter and review all Bin Smart pickup requests, then open a request to approve, assign, reassign, reject or cancel it.",
};

export default function AdminRequestsPage() {
  return <AdminRequestsManager />;
}
