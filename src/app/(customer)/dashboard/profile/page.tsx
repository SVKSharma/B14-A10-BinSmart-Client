import type { Metadata } from "next";
import { ProfileEditor } from "@/components/profile/profile-editor";

export const metadata: Metadata = {
  title: "Your profile",
  description:
    "View and update your Bin Smart contact details and profile photo.",
};

export default function CustomerProfilePage() {
  return <ProfileEditor />;
}
