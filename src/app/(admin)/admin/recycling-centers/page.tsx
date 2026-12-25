import type { Metadata } from "next";
import { LOCATION_CONFIGS } from "@/lib/admin-locations";
import { AdminLocationsManager } from "@/components/admin/admin-locations-manager";

export const metadata: Metadata = {
  title: "Recycling centres",
  description:
    "Create, edit, deactivate and safely delete Bin Smart recycling centres.",
};

export default function AdminCentersPage() {
  return <AdminLocationsManager config={LOCATION_CONFIGS.centers} />;
}
