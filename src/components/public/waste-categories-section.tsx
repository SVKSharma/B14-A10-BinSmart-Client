import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowUpRightIcon,
  PackageSearchIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { PublicDataError } from "@/components/public/data-error";
import { PublicEmptyState } from "@/components/public/public-empty-state";
import { SectionIntro } from "@/components/public/section-intro";
import {
  WasteCategoryExplorer,
  WasteCategoryExplorerSkeleton,
} from "@/components/public/waste-category-explorer";
import { getPublicCategories } from "@/lib/public-api";

async function WasteCategoriesContent() {
  const result = await getPublicCategories();

  if (!result.ok) {
    return (
      <PublicDataError
        title="Waste categories couldn't load"
        message={result.message}
      />
    );
  }

  if (result.data.length === 0) {
    return (
      <PublicEmptyState
        icon={PackageSearchIcon}
        title="No waste categories are open for collection right now"
        description="Categories come straight from the live Bin Smart catalog. When operations activates a material stream, its card — with examples, rate and Request Pickup — will appear here."
        action={
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
          >
            Explore collection services
            <ArrowUpRightIcon aria-hidden="true" className="size-4" />
          </Link>
        }
      />
    );
  }

  return <WasteCategoryExplorer categories={result.data} />;
}

/**
 * `/waste-categories`: full active catalog with accepted examples, per-kg
 * prices, details dialog and role-aware Request Pickup. Fetches at request
 * time inside Suspense so the public shell and hero stay prerendered.
 */
export function WasteCategoriesCatalog() {
  return (
    <section
      id="category-catalog"
      aria-labelledby="category-catalog-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="category-catalog-title"
            eyebrow="01 · Active waste categories"
            title={
              <>
                What&apos;s collected, what it accepts and{" "}
                <span className="marker-highlight">what it pays.</span>
              </>
            }
            description="Every card below is an active category from the same catalog the Admin dashboard manages. Open details for the full accepted list and Request Pickup."
          />
          <div className="flex max-w-sm shrink-0 items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sky/45 text-foreground"
            >
              <ShieldCheckIcon className="size-4" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Only active categories appear here. Paused, inactive or removed
              materials stay out of the catalog and out of every request.
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <Suspense fallback={<WasteCategoryExplorerSkeleton />}>
            <WasteCategoriesContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
