import type { Metadata } from "next";
import { DesignProof } from "./_design-proof/design-proof";

export const metadata: Metadata = {
  title: { absolute: "Design system proof · Bin Smart" },
  description:
    "Temporary visual proof for the Bin Smart design system: tokens, typography, primitives and motion.",
};

export default function DesignProofPage() {
  return <DesignProof />;
}
