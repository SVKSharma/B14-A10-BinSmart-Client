import { Suspense } from "react";
import { MapPinnedIcon } from "lucide-react";
import { PublicDataError } from "@/components/public/data-error";
import { SectionIntro } from "@/components/public/section-intro";
import {
  ServiceAreaFinder,
  ServiceAreaFinderSkeleton,
} from "@/components/public/service-area-finder";
import { getPublicAreas } from "@/lib/public-api";

async function ServiceAreasContent() {
  const result = await getPublicAreas();

  if (!result.ok) {
    return (
      <PublicDataError
        title="Service areas couldn't load"
        message={result.message}
      />
    );
  }

  return <ServiceAreaFinder areas={result.data} />;
}

/**
 * Extra Home section 2: active Service Area Finder. Reads live areas from
 * `GET /api/public/areas` in its own Suspense boundary so the section can
 * stream in with an honest skeleton while the rest of Home is prerendered.
 */
export function HomeServiceAreasSection() {
  return (
    <section
      id="service-area-finder"
      aria-labelledby="home-service-areas-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="home-service-areas-title"
            eyebrow="08 · Service area finder"
            title={
              <>
                Check if pickups are live{" "}
                <span className="marker-highlight">on your street.</span>
              </>
            }
            description="Search the neighbourhoods where Bin Smart currently schedules collection. Every area below is live from the public catalog — nothing hidden, nothing guessed."
          />
          <div className="flex max-w-sm shrink-0 items-start gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:mb-1">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary"
            >
              <MapPinnedIcon className="size-4" />
            </span>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Only active pickup areas are listed. If your neighbourhood
              isn&apos;t here yet, pickups aren&apos;t open there — new areas
              appear as operations expand.
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <Suspense fallback={<ServiceAreaFinderSkeleton />}>
            <ServiceAreasContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
