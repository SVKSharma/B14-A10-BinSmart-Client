import type { Metadata } from "next";
import { AdminOperatorsManager } from "@/components/admin/admin-operators-manager";

export const metadata: Metadata = {
  title: "Operators",
  description:
    "Create, edit, deactivate and safely delete Bin Smart operator accounts, and review assigned requests.",
};

export default function AdminOperatorsPage() {
  return <AdminOperatorsManager />;
}
