import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  RecycleIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { PublicDataError } from "@/components/public/data-error";
import { Reveal } from "@/components/motion/reveal";
import { SectionIntro } from "@/components/public/section-intro";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { formatTakaFromPoisha } from "@/lib/format";
import { getPublicCategories } from "@/lib/public-api";
import { getCategoryHref } from "@/lib/public-config";
import type { PublicCategory } from "@/lib/public-types";

function CategoryCard({
  category,
  index,
}: {
  category: PublicCategory;
  index: number;
}) {
  return (
    <Reveal delay={index * 0.045} className="h-full">
      <article
        data-public-category-card={category.slug}
        className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-card p-2.5 text-card-foreground ring-1 ring-foreground/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-32px_rgba(16,35,27,0.45)] motion-reduce:transform-none motion-reduce:transition-none"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.55rem] bg-muted">
          <Image
            src={category.image.url}
            alt={`${category.name} illustration`}
            fill
            unoptimized
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
          />
          <span className="metric absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#10231B]/90 px-3 py-1.5 text-[11px] font-medium text-[#F6F2E8] backdrop-blur-xs">
            <span className="text-[#C9F26B]">
              {formatTakaFromPoisha(category.pricePerKgPoisha)}
            </span>
            <span className="text-[#F6F2E8]/70">/ kg</span>
          </span>
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#F6F2E8]/95 px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#10231B] uppercase">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-[#155E43]" />
            Active
          </span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 pt-5 pb-3.5 sm:px-4">
          <h3 className="font-display text-2xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance">
            {category.name}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {category.description}
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
            <Link
              href={getCategoryHref(category.slug)}
              className="group/link inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-primary underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none"
            >
              Learn More
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </Link>
            <ArrowUpRightIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-muted-foreground/60"
            />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

/** Honest placeholder shown while request-time category data resolves. */
export function HomeCategoriesSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading waste categories"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          aria-hidden="true"
          className="overflow-hidden rounded-[2rem] bg-card p-2.5 ring-1 ring-foreground/10"
        >
          <div className="aspect-[4/3] rounded-[1.55rem] bg-muted" />
          <div className="space-y-3 px-3.5 pt-5 pb-5">
            <div className="h-6 w-2/5 rounded-full bg-muted" />
            <div className="h-3.5 w-full rounded-full bg-muted" />
            <div className="h-3.5 w-4/5 rounded-full bg-muted" />
            <div className="mt-2 h-4 w-28 rounded-full bg-muted" />
          </div>
        </div>
      ))}
      <span className="sr-only">Loading waste categories…</span>
    </div>
  );
}

async function HomeCategoriesContent() {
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
      <div className="flex flex-col items-start gap-4 rounded-[2rem] border border-dashed border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary"
        >
          <RecycleIcon className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-semibold tracking-[-0.025em]">
            No categories are open for collection yet
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Active materials will appear here as soon as operations publish them.
            In the meantime, explore the services we&apos;re building.
          </p>
        </div>
        <Link
          href="/services"
          className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
        >
          Explore services
          <ArrowRightIcon aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((category, index) => (
        <CategoryCard key={category.id} category={category} index={index} />
      ))}
    </div>
  );
}

/**
 * Home section 2: active waste categories loaded at request time from
 * `GET /api/public/categories`. Every card is rendered from the API DTO, so
 * inactive or deleted categories never appear here.
 */
export function HomeCategoriesSection() {
  return (
    <section
      id="waste-categories"
      aria-labelledby="home-categories-title"
      className="scroll-mt-24 border-t border-border/70 bg-muted/25 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionIntro
            id="home-categories-title"
            eyebrow="02 · Dynamic waste categories"
            title={
              <>
                Every material has a{" "}
                <span className="marker-highlight">next stop.</span>
              </>
            }
            description="These are the waste categories open for collection right now. Rates and accepted materials are live from the Bin Smart catalog."
          />
          <div className="flex shrink-0 flex-col items-start gap-3 lg:items-end">
            <Link
              href="/waste-categories"
              className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
            >
              View all categories
              <ArrowUpRightIcon aria-hidden="true" />
            </Link>
            <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheckIcon aria-hidden="true" className="size-3.5 text-primary" />
              Showing active categories only
            </p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <Suspense fallback={<HomeCategoriesSkeleton />}>
            <HomeCategoriesContent />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
