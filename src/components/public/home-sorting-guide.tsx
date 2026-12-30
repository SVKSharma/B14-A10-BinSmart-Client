import { Suspense } from "react";
import { PublicDataError } from "@/components/public/data-error";
import {
  MaterialSortingGuide,
  MaterialSortingGuideSkeleton,
} from "@/components/public/material-sorting-guide";
import { SectionIntro } from "@/components/public/section-intro";
import { getPublicCategories } from "@/lib/public-api";

async function SortingGuideContent() {
  const result = await getPublicCategories();

  if (!result.ok) {
    return (
      <PublicDataError
        title="Sorting guide couldn't load"
        message={result.message}
      />
    );
  }

  return <MaterialSortingGuide categories={result.data} />;
}

/**
 * Extra Home section 1: interactive Material Sorting Guide. It reads active
 * categories from the public API and sits in its own Suspense boundary.
 */
export function HomeSortingGuideSection() {
  return (
    <section
      id="sorting-guide"
      aria-labelledby="home-sorting-guide-title"
      className="scroll-mt-24 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="home-sorting-guide-title"
            eyebrow="10 · Material sorting guide"
            title={
              <>
                Don&apos;t guess the bin.{" "}
                <span className="marker-highlight">Check the field guide.</span>
              </>
            }
            description="A scroll-driven deck of sorting cards for common household items — each card maps to a live active stream with preparation notes and accepted examples from the catalog."
          />
          <p className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-accent px-3.5 py-2 text-xs font-medium text-accent-foreground ring-1 ring-foreground/10 lg:self-end">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Scroll-driven deck · jump to any card
          </p>
        </div>

        <div className="mt-10 sm:mt-12">
          <Suspense fallback={<MaterialSortingGuideSkeleton />}>
            <SortingGuideContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
