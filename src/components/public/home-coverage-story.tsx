import { Suspense } from "react";
import { BangladeshCoverageMap } from "@/components/public/bangladesh-coverage-map";
import { PublicAutoRefresh } from "@/components/public/retry-button";
import { getPublicAreas } from "@/lib/public-api";

function CoverageSkeleton() {
  return (
    <section
      id="coverage"
      aria-label="Loading national coverage map"
      className="dark scroll-mt-24 bg-[#0B1B15] py-20 text-[#F6F2E8] [color-scheme:dark] sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div
          role="status"
          className="grid gap-10 lg:grid-cols-12 lg:items-center"
        >
          <div aria-hidden="true" className="space-y-4 lg:col-span-5">
            <div className="h-3.5 w-40 rounded-full bg-[#C9F26B]/25" />
            <div className="h-12 w-11/12 rounded-2xl bg-[#F6F2E8]/10" />
            <div className="h-12 w-3/4 rounded-2xl bg-[#F6F2E8]/10" />
            <div className="h-4 w-full rounded-full bg-[#F6F2E8]/8" />
            <div className="h-4 w-4/5 rounded-full bg-[#F6F2E8]/8" />
          </div>
          <div
            aria-hidden="true"
            className="h-[28rem] rounded-[2.5rem] border border-[#F6F2E8]/10 bg-[#07130F] lg:col-span-7 lg:h-[38rem]"
          />
          <span className="sr-only">Loading national coverage map…</span>
        </div>
      </div>
    </section>
  );
}

async function CoverageContent() {
  const result = await getPublicAreas();
  return (
    <>
      {!result.ok ? <PublicAutoRefresh /> : null}
      <BangladeshCoverageMap
        areas={result.ok ? result.data : []}
        areasOk={result.ok}
      />
    </>
  );
}

/**
 * Section 08: the national coverage showpiece. Live active areas stream in
 * from the public catalog inside this Suspense boundary, while the district
 * geometry is bundled locally so the map never waits on a tile provider.
 */
export function HomeCoverageSection() {
  return (
    <Suspense fallback={<CoverageSkeleton />}>
      <CoverageContent />
    </Suspense>
  );
}
