import type { Metadata } from "next";
import { HomeCategoriesSection } from "@/components/public/home-categories";
import { HomeHero } from "@/components/public/home-hero";
import { HomeHowItWorks } from "@/components/public/home-how-it-works";
import { HomeRecyclingAwareness } from "@/components/public/home-recycling-awareness";
import { HomeServiceAreasSection } from "@/components/public/home-service-areas";
import { HomeSortingGuideSection } from "@/components/public/home-sorting-guide";
import { HomeWhyChooseUs } from "@/components/public/home-why-choose-us";

export const metadata: Metadata = {
  title: {
    absolute: "Bin Smart — Smart Waste Collection & Recycling in Dhaka",
  },
  description:
    "Bin Smart connects Dhaka households with verified collectors and recycling centres. Request a pickup, follow every handover, pay for verified weight and see waste return as material.",
};

/**
 * Public home page — all six assignment §4.1 sections:
 * 1 Hero, 2 dynamic active waste categories, 3 Why Choose Us,
 * 4 How It Works (five steps), 5 Recycling Awareness and
 * 6 two extra tools: Material Sorting Guide + active Service Area Finder.
 * Dynamic sections read the public catalog at request time inside Suspense.
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeCategoriesSection />
      <HomeWhyChooseUs />
      <HomeHowItWorks />
      <HomeRecyclingAwareness />
      <HomeSortingGuideSection />
      <HomeServiceAreasSection />
    </>
  );
}
