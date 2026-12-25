import type { Metadata } from "next";
import { LOCATION_CONFIGS } from "@/lib/admin-locations";
import { AdminLocationsManager } from "@/components/admin/admin-locations-manager";

export const metadata: Metadata = {
  title: "Service areas",
  description:
    "Create, edit, deactivate and safely delete Bin Smart pickup service areas.",
};

export default function AdminAreasPage() {
  return <AdminLocationsManager config={LOCATION_CONFIGS.areas} />;
}
