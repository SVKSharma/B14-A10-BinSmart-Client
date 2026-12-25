import type { Metadata } from "next";
import { NotificationsInbox } from "@/components/notifications/notifications-inbox";

export const metadata: Metadata = {
  title: "Notifications",
  description:
    "Follow pickup, payment and recycling updates for your Bin Smart account.",
};

export default function NotificationsPage() {
  return <NotificationsInbox />;
}
