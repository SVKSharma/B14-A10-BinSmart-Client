import type { Metadata } from "next";
import { AdminCategoriesManager } from "@/components/admin/admin-categories-manager";

export const metadata: Metadata = {
  title: "Waste categories",
  description:
    "Create, edit, deactivate and safely delete Bin Smart waste categories, pricing and accepted examples.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesManager />;
}
