"use client";

import Marquee from "react-fast-marquee";
import { QuoteIcon, StarIcon } from "lucide-react";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
import { cn } from "cn";
import { getInitials } from "@/lib/format";
import { PUBLIC_REVIEWS, type ShowcaseReview } from "@/lib/public-content";

const AVATAR_TONES = [
  "bg-signal text-signal-foreground",
  "bg-sky text-sky-foreground",
  "bg-clay text-clay-foreground",
  "bg-accent text-accent-foreground",
] as const;

function ReviewCard({
  review,
  index,
}: {
  review: ShowcaseReview;
  index: number;
}) {
  return (
    <article className="premium-card mx-3 flex w-[19rem] shrink-0 flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:w-[22rem]">
      <div className="flex items-start justify-between gap-3">
        <div
          className="flex items-center gap-1 text-clay"
          role="img"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: review.rating }).map((_, starIndex) => (
            <StarIcon
              key={starIndex}
              aria-hidden="true"
              className="size-4 fill-current"
            />
          ))}
        </div>
        <QuoteIcon
          aria-hidden="true"
          className="size-7 shrink-0 text-primary/20"
        />
      </div>

      <blockquote className="mt-5 flex-1 text-[0.95rem] leading-relaxed text-foreground">
        &ldquo;{review.quote}&rdquo;
      </blockquote>

      <footer className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
            AVATAR_TONES[index % AVATAR_TONES.length],
          )}
        >
          {getInitials(review.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{review.name}</p>
          <p className="truncate text-xs font-medium text-muted-foreground">
            {review.area} · {review.role}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold tracking-wide text-accent-foreground uppercase">
          {review.material}
        </span>
      </footer>
    </article>
  );
}

function ReviewRail({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <div
      className="flex shrink-0 items-stretch"
      aria-hidden={duplicate ? "true" : undefined}
    >
      {PUBLIC_REVIEWS.map((review, index) => (
        <ReviewCard key={review.id} review={review} index={index} />
      ))}
    </div>
  );
}

/**
 * Continuous right-to-left review rail built with React Fast Marquee.
 * Reduced-motion users get the same cards as a static wrapped grid.
 */
export function ReviewsMarquee() {
  const reduceMotion = useHydratedReducedMotion();

  if (reduceMotion) {
    return (
      <ul className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {PUBLIC_REVIEWS.map((review, index) => (
          <li key={review.id} className="flex">
            <div className="w-full [&>article]:mx-0 [&>article]:w-full">
              <ReviewCard review={review} index={index} />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      className="relative overflow-hidden"
      role="group"
      aria-label="Showcase customer and operator reviews"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent sm:w-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent sm:w-24"
      />
      <Marquee
        direction="left"
        speed={36}
        autoFill
        pauseOnHover
        pauseOnClick
        gradient={false}
      >
        <ReviewRail />
      </Marquee>
    </div>
  );
}
