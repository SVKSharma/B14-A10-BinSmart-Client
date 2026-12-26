import type { Metadata } from "next";
import { CustomerRequestsManager } from "@/components/customer/customer-requests-manager";

export const metadata: Metadata = {
  title: "My requests",
  description:
    "Search, filter and sort your Bin Smart pickup requests and open each request's full details and timeline.",
};

export default function CustomerRequestsPage() {
  return <CustomerRequestsManager />;
}
