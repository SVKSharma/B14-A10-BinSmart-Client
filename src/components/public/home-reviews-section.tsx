import { MessageSquareQuoteIcon } from "lucide-react";
import { ReviewsMarquee } from "@/components/public/reviews-marquee";
import { SHOWCASE_DISCLOSURE } from "@/lib/public-content";

/** Section 12: continuous right-to-left review marquee (React Fast Marquee). */
export function HomeReviewsSection() {
  return (
    <section
      aria-labelledby="home-reviews-title"
      className="scroll-mt-24 overflow-hidden py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
              12 · Customer stories
            </p>
            <h2
              id="home-reviews-title"
              className="mt-3 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
            >
              Loved at the{" "}
              <span className="marker-highlight">doorstep.</span>
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pickup mornings, honest weights and cleaner kitchens — in the
              words of the households and crews who use Bin Smart.
            </p>
          </div>
          <p className="premium-card inline-flex max-w-xs shrink-0 items-start gap-2.5 rounded-2xl bg-card p-3.5 text-xs leading-relaxed font-medium text-muted-foreground ring-1 ring-foreground/10 lg:mb-1">
            <MessageSquareQuoteIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span>
              Hover to pause the reviews.{" "}
              <span className="font-medium text-foreground">
                {SHOWCASE_DISCLOSURE}
              </span>
            </span>
          </p>
        </div>
      </div>

      <div className="mt-10 sm:mt-12">
        <ReviewsMarquee />
      </div>
    </section>
  );
}
