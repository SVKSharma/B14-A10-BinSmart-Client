import type { Metadata } from "next";
import { AccessDeniedActions } from "./access-denied-actions";

export const metadata: Metadata = {
  title: "Access denied",
  description: "This Bin Smart workspace belongs to a different account role.",
  robots: { index: false, follow: false },
};

export default function AccessDeniedPage() {
  return <AccessDeniedActions />;
}
