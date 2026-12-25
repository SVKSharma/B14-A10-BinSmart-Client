import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenCheckIcon,
  MailIcon,
  RecycleIcon,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { PublicCtaBand } from "@/components/public/public-cta-band";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { WasteCategoriesCatalog } from "@/components/public/waste-categories-section";
import { PUBLIC_CONTACT } from "@/lib/public-config";

export const metadata: Metadata = {
  title: "Waste Categories",
  description:
    "Browse every active Bin Smart waste category with descriptions, accepted waste examples, collection price per kilogram, full details and Request Pickup.",
};

function CategoriesHeroCard() {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-[#10231B] p-5 text-[#F6F2E8] shadow-[0_30px_70px_-38px_rgba(16,35,27,0.7)] ring-1 ring-foreground/10 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-14 size-44 rounded-full border-[26px] border-[#C9F26B]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 size-56 rounded-full bg-[#155E43]"
      />

      <div className="relative">
        <p className="metric inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
          <BookOpenCheckIcon aria-hidden="true" className="size-4" />
          Field note · Read before you sort
        </p>
        <h2 className="mt-4 max-w-sm font-display text-3xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
          A catalog you can actually sort with.
        </h2>

        <div className="mt-6 rounded-[1.75rem] bg-[#F6F2E8] p-4 text-[#10231B] shadow-lg ring-1 ring-[#10231B]/10 sm:p-5">
          <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#10231B]/55 uppercase">
            Every category card shows
          </p>
          <ul className="mt-3 space-y-2.5 text-sm leading-snug">
            {[
              "A live description and illustration from the catalog.",
              "Accepted waste examples for that stream.",
              "The collection price per kilogram, updated by operations.",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5">
                <RecycleIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-[#155E43]"
                />
                {line}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#10231B]/10 pt-4">
            <PickupCtaButton label="Request Pickup" size="default" />
            <Link
              href="/#sorting-guide"
              className="inline-flex items-center gap-1 rounded-full px-2 text-xs font-semibold text-[#155E43] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#155E43] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F2E8] focus-visible:outline-none"
            >
              Sorting guide
              <ArrowRightIcon aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * `/waste-categories` — active categories from the public catalog including
 * accepted examples, collection price per kg, a details dialog and role-aware
 * Request Pickup actions.
 */
export default function WasteCategoriesPage() {
  return (
    <div data-slot="waste-categories-page">
      <PublicPageHero
        eyebrow="Waste categories · Live catalog"
        title={
          <>
            Know what goes in each stream{" "}
            <span className="marker-highlight">before pickup day.</span>
          </>
        }
        description="Browse every active material category, see the accepted waste examples and collection price per kilogram, then open details or request a pickup without leaving the catalog."
        actions={
          <>
            <PickupCtaButton label="Request Pickup" />
            <Link
              href="/services"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Explore services
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </>
        }
        aside={<CategoriesHeroCard />}
      />

      <WasteCategoriesCatalog />

      <section aria-labelledby="category-help-title" className="py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-6 rounded-[2rem] bg-card p-6 ring-1 ring-foreground/10 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="metric text-[11px] font-medium tracking-[0.18em] text-primary uppercase">
                02 · Sorting question?
              </p>
              <h2
                id="category-help-title"
                className="mt-3 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-3xl"
              >
                Not sure whether something belongs in a stream?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Test everyday items with the interactive Material Sorting Guide
                on Home, or ask the Bin Smart team before putting questionable
                material out for handover.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <Link
                href="/#sorting-guide"
                className={cn(buttonVariants({ variant: "outline", size: "default" }))}
              >
                <BookOpenCheckIcon aria-hidden="true" />
                Open sorting guide
              </Link>
              <a
                href={`mailto:${PUBLIC_CONTACT.email}`}
                className={cn(buttonVariants({ variant: "secondary", size: "default" }))}
              >
                <MailIcon aria-hidden="true" />
                Ask the team
              </a>
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand
        eyebrow="From catalog to doorstep"
        title={
          <>
            Found your stream?{" "}
            <span className="text-[#C9F26B]">Request the pickup.</span>
          </>
        }
        description="Requests use the same active categories you see above — choose your materials, confirm your area and we'll take it from there."
        secondary={{ href: "/services", label: "See collection services" }}
      />
    </div>
  );
}
