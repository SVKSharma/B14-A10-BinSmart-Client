import { Suspense } from "react";
import Link from "next/link";
import { RadioIcon } from "lucide-react";
import { SignalMarquee } from "@/components/public/signal-marquee";
import { PublicAutoRefresh } from "@/components/public/retry-button";
import { getPublicAreas, getPublicCategories } from "@/lib/public-api";

function SignalMarqueeSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading live catalog ticker"
      className="flex items-center gap-4 overflow-hidden bg-[#10231B] px-5 py-4 sm:px-10"
    >
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#C9F26B] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#10231B] uppercase"
      >
        <RadioIcon className="size-3" />
        Live
      </span>
      <div aria-hidden="true" className="flex flex-1 items-center gap-3">
        {[72, 96, 64, 84, 70].map((width, index) => (
          <span
            key={index}
            className="h-3 shrink-0 rounded-full bg-[#F6F2E8]/12"
            style={{ width }}
          />
        ))}
      </div>
      <span className="sr-only">Loading live catalog ticker…</span>
    </div>
  );
}

async function SignalMarqueeContent() {
  const [categoriesResult, areasResult] = await Promise.all([
    getPublicCategories(),
    getPublicAreas(),
  ]);

  if (!categoriesResult.ok || categoriesResult.data.length === 0) {
    return (
      <div className="bg-[#10231B] px-5 py-3.5 text-center text-xs font-medium tracking-[0.14em] text-[#F6F2E8]/80 uppercase sm:px-8">
        <PublicAutoRefresh />
        <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="size-1.5 rounded-full bg-[#C9F26B]" aria-hidden="true" />
          Live catalog unavailable right now —
          <Link
            href="/services"
            className="rounded-sm font-semibold text-[#C9F26B] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10231B] focus-visible:outline-none"
          >
            browse services
          </Link>
        </span>
      </div>
    );
  }

  return (
    <SignalMarquee
      categories={categoriesResult.data}
      areas={areasResult.ok ? areasResult.data : []}
    />
  );
}

/**
 * Full-bleed live signal ticker directly under the hero. Reads active
 * categories and areas from the public catalog and scrolls continuously
 * right-to-left with React Fast Marquee (static row under reduced motion).
 */
export function HomeSignalMarqueeSection() {
  return (
    <section aria-label="Live Bin Smart catalog ticker" data-slot="signal-marquee">
      <Suspense fallback={<SignalMarqueeSkeleton />}>
        <SignalMarqueeContent />
      </Suspense>
    </section>
  );
}
