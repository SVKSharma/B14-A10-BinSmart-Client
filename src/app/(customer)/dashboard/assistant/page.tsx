import type { Metadata } from "next";
import { RecyclingAssistant } from "@/components/assistant/recycling-assistant";

export const metadata: Metadata = {
  title: "Recycling assistant",
  description:
    "Ask Bin Smart's AI recycling assistant how to sort waste, recycle materials and request a pickup.",
};

export default function RecyclingAssistantPage() {
  return <RecyclingAssistant />;
}
