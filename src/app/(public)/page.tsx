import type { Metadata } from "next";
import { HomeCategoriesSection } from "@/components/public/home-categories";
import { HomeClosingCta } from "@/components/public/home-closing-cta";
import { HomeCoverageSection } from "@/components/public/home-coverage-story";
import { HomeFaq } from "@/components/public/home-faq";
import { HomeHero } from "@/components/public/home-hero";
import { HomeHowItWorks } from "@/components/public/home-how-it-works";
import { HomeImpactWallSection } from "@/components/public/home-impact-wall";
import { HomeRecyclingAwareness } from "@/components/public/home-recycling-awareness";
import { HomeReviewsSection } from "@/components/public/home-reviews-section";
import { HomeServiceAreasSection } from "@/components/public/home-service-areas";
import { HomeSignalMarqueeSection } from "@/components/public/home-signal-marquee";
import { HomeSortingGuideSection } from "@/components/public/home-sorting-guide";
import { HomeTrustSection } from "@/components/public/home-trust-section";
import { HomeWhyChooseUs } from "@/components/public/home-why-choose-us";

export const metadata: Metadata = {
  title: {
    absolute: "Bin Smart — Doorstep Waste Pickup & Recycling in Bangladesh",
  },
  description:
    "Bin Smart connects households across Bangladesh with verified collectors and recycling centres. Request a doorstep pickup, track every step, pay for verified weight and keep valuable materials in circulation.",
};

/**
 * Public home page, composed in the landing narrative order:
 * 01 Hero → 02 Live Signal Marquee → 03 Impact Wall → 04 Waste Categories →
 * 05 Why Choose Us → 06 Follow the Truck → 07 Coverage → 08 Service Area Finder
 * → 09 Recycling Awareness → 10 Sorting Guide → 11 Trusted Network →
 * 12 Reviews → 13 FAQ → 14 Closing CTA.
 * Dynamic sections read the public catalog at request time inside Suspense.
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeSignalMarqueeSection />
      <HomeImpactWallSection />
      <HomeCategoriesSection />
      <HomeWhyChooseUs />
      <HomeHowItWorks />
      <HomeCoverageSection />
      <HomeServiceAreasSection />
      <HomeRecyclingAwareness />
      <HomeSortingGuideSection />
      <HomeTrustSection />
      <HomeReviewsSection />
      <HomeFaq />
      <HomeClosingCta />
    </>
  );
}
