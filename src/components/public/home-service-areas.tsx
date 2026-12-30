import { Suspense } from "react";
import {
  MapPinnedIcon,
  SearchIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";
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
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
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
            className="lg:col-span-7"
          />
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-[2rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-5">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-10 size-36 rounded-full border-[18px] border-primary/8"
              />
              <div className="relative flex items-center justify-between gap-3">
                <p className="metric text-[10px] font-semibold tracking-[0.16em] text-primary uppercase">
                  Live finder
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold tracking-wide text-accent-foreground uppercase">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-primary"
                  />
                  Public catalog
                </span>
              </div>
              <div className="relative mt-4 grid grid-cols-2 gap-2.5">
                {[
                  { icon: SearchIcon, label: "Search by area" },
                  { icon: MapPinnedIcon, label: "Filter by city" },
                  { icon: ShieldCheckIcon, label: "Active areas only" },
                  { icon: TruckIcon, label: "Doorstep pickup" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 rounded-2xl bg-muted/55 px-3 py-2.5 ring-1 ring-foreground/5"
                    >
                      <span
                        aria-hidden="true"
                        className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-card text-primary ring-1 ring-foreground/10"
                      >
                        <Icon className="size-3.5" />
                      </span>
                      <span className="text-xs leading-snug font-medium">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="relative mt-4 text-xs leading-relaxed text-muted-foreground">
                Only active pickup areas are listed. If your neighbourhood
                isn&apos;t here yet, pickups aren&apos;t open there — new areas
                appear as operations expand.
              </p>
            </div>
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
