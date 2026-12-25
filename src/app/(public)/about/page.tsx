import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ClipboardCheckIcon,
  EyeIcon,
  ListChecksIcon,
  MapPinIcon,
  RecycleIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TruckIcon,
  UsersIcon,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { PublicCtaBand } from "@/components/public/public-cta-band";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { SectionIntro } from "@/components/public/section-intro";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Bin Smart is a Dhaka-first smart waste collection and recycling platform built around traceable handovers, verified weights, clear per-kg rates and a visible circular loop.",
};

const PRINCIPLES = [
  {
    number: "01",
    icon: EyeIcon,
    title: "Visibility over guesswork",
    description:
      "Every request carries a status from submission through approval, collection, payment and final processing. Nobody has to guess what happened to the bag.",
    tile: "bg-signal text-signal-foreground",
  },
  {
    number: "02",
    icon: ScaleIcon,
    title: "Fairness by verified weight",
    description:
      "Rates are published per kilogram in the active catalog. The amount charged follows the weight recorded at handover — not a rough visual estimate.",
    tile: "bg-sky text-sky-foreground",
  },
  {
    number: "03",
    icon: RecycleIcon,
    title: "Material honesty",
    description:
      "Accepted examples, sorting guidance and processing outcomes are written around what actually happens to each stream after collection.",
    tile: "bg-accent text-accent-foreground",
  },
  {
    number: "04",
    icon: MapPinIcon,
    title: "Neighbourhood first",
    description:
      "We list only active pickup areas and active material categories. If something isn't open yet, the platform says so instead of pretending.",
    tile: "bg-clay text-clay-foreground",
  },
] as const;

const CAPABILITIES = [
  {
    icon: TruckIcon,
    title: "Doorstep collection",
    description:
      "Customers request a pickup for the active materials they have ready, in a neighbourhood where collection is live. Requests are reviewed before an operator is sent.",
  },
  {
    icon: ListChecksIcon,
    title: "One live catalog",
    description:
      "Waste categories drive the public Home, Services and Waste Categories pages. There is no second hardcoded service list to drift out of date.",
  },
  {
    icon: ScaleIcon,
    title: "Weighted, transparent fees",
    description:
      "Each category has a rate per kilogram. Verified weights at handover are what turn that rate into the final amount a customer pays.",
  },
  {
    icon: RecycleIcon,
    title: "Sorted and recovered",
    description:
      "Operators record how collected material was processed, per category, so every request can close with a visible recovery outcome.",
  },
] as const;

const ROLES = [
  {
    role: "Customer",
    icon: UsersIcon,
    tile: "bg-signal text-signal-foreground",
    eyebrow: "Requests a pickup",
    description:
      "Registers, keeps profile and phone details current, requests one or more active material categories, tracks every status and pays the verified collection fee.",
  },
  {
    role: "Operator",
    icon: TruckIcon,
    tile: "bg-clay text-clay-foreground",
    eyebrow: "Collects and records",
    description:
      "Sees assigned pickups, records arrival, verified weights and processing outcomes for each material so the handover trail stays complete.",
  },
  {
    role: "Admin",
    icon: ClipboardCheckIcon,
    tile: "bg-sky text-sky-foreground",
    eyebrow: "Runs the platform",
    description:
      "Reviews and approves pickup requests, creates operator accounts, manages waste categories and active service areas, and oversees requests through to completion.",
  },
] as const;

function AboutHeroArt() {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-[#10231B] shadow-[0_30px_70px_-38px_rgba(16,35,27,0.7)] ring-1 ring-foreground/10">
      <div className="relative aspect-[6/5] w-full">
        <Image
          src="/images/public/about-circular-loop.svg"
          alt="A circular neighbourhood handover map linking homes to sorted material tokens and a central recycling loop."
          fill
          unoptimized
          sizes="(min-width: 1024px) 38vw, (min-width: 640px) 28rem, 100vw"
          className="object-cover"
        />
      </div>
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl bg-[#F6F2E8]/95 px-4 py-3 text-[#10231B] shadow-lg ring-1 ring-[#10231B]/10">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <ShieldCheckIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-[#155E43]"
          />
          <span className="truncate">From doorstep to next use</span>
        </span>
        <span className="metric shrink-0 text-[10px] tracking-[0.16em] text-[#10231B]/60 uppercase">
          Field note 02
        </span>
      </div>
    </div>
  );
}

/**
 * `/about`: concise original story of Bin Smart — mission, platform
 * capabilities, the three working roles and our Dhaka-first starting point.
 */
export default function AboutPage() {
  return (
    <div data-slot="about-page">
      <PublicPageHero
        eyebrow="About Bin Smart · Circular City Field Notes"
        title={
          <>
            Waste isn&apos;t the end of the line.{" "}
            <span className="marker-highlight">It&apos;s a handover.</span>
          </>
        }
        description="Bin Smart is a smart waste collection and recycling platform being built for Dhaka neighbourhoods — connecting households, verified collection operators and recycling operations through one traceable loop."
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
        aside={<AboutHeroArt />}
      />

      <section
        id="mission"
        aria-labelledby="mission-title"
        className="scroll-mt-24 py-20 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <SectionIntro
                  id="mission-title"
                  eyebrow="01 · Our starting point"
                  title={
                    <>
                      A dense city needs a{" "}
                      <span className="marker-highlight">clearer loop.</span>
                    </>
                  }
                  description="In Dhaka, waste changes hands several times between a kitchen and its next useful life. Each handover is a chance for material to leak out of the loop — or to be weighed, sorted and recovered properly."
                />

                <Reveal delay={0.06} className="mt-7">
                  <figure className="overflow-hidden rounded-[2rem] bg-signal p-6 text-signal-foreground ring-1 ring-foreground/10 sm:p-7">
                    <p className="metric text-[10px] font-medium tracking-[0.18em] uppercase opacity-70">
                      Our working belief
                    </p>
                    <blockquote className="mt-3 max-w-md font-display text-2xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance">
                      &ldquo;If a pickup can be followed from request to
                      outcome, recycling stops being a promise and starts being
                      a record.&rdquo;
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-2 text-sm font-medium">
                      <RecycleIcon aria-hidden="true" className="size-4" />
                      Built around the real Bin Smart workflow.
                    </figcaption>
                  </figure>
                </Reveal>
              </div>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {PRINCIPLES.map((principle, index) => {
                const Icon = principle.icon;
                return (
                  <li key={principle.number} className="h-full">
                    <Reveal delay={index * 0.05} className="h-full">
                      <article className="flex h-full flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-7">
                        <div className="flex items-start justify-between gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "flex size-12 items-center justify-center rounded-2xl ring-1 ring-foreground/10",
                              principle.tile,
                            )}
                          >
                            <Icon className="size-5" />
                          </span>
                          <span className="metric text-[11px] font-medium tracking-[0.18em] text-muted-foreground/70">
                            {principle.number}
                          </span>
                        </div>
                        <h3 className="mt-6 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                          {principle.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                          {principle.description}
                        </p>
                      </article>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section
        id="what-we-do"
        aria-labelledby="what-we-do-title"
        className="scroll-mt-24 border-y border-border/70 bg-muted/25 py-20 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionIntro
              id="what-we-do-title"
              eyebrow="02 · What the platform does"
              title={
                <>
                  Collection is the start.{" "}
                  <span className="marker-highlight">Recovery is the point.</span>
                </>
              }
              description="Bin Smart is one connected workflow for turning mixed household waste into sorted, accounted-for material streams."
            />
            <Link
              href="/waste-categories"
              className={cn(
                buttonVariants({ variant: "outline", size: "default" }),
                "shrink-0",
              )}
            >
              Browse live categories
              <ArrowUpRightIcon aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITIES.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <li key={capability.title} className="h-full">
                  <Reveal delay={index * 0.05} className="h-full">
                    <article className="flex h-full flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10">
                      <span
                        aria-hidden="true"
                        className="flex size-11 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-foreground/10"
                      >
                        <Icon className="size-5" />
                      </span>
                      <h3 className="mt-9 font-display text-xl leading-[1.12] font-semibold tracking-[-0.025em] text-balance">
                        {capability.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {capability.description}
                      </p>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        id="roles"
        aria-labelledby="roles-title"
        className="scroll-mt-24 py-20 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <SectionIntro
            id="roles-title"
            eyebrow="03 · Three roles, one handover"
            title={
              <>
                Everyone sees the part they{" "}
                <span className="marker-highlight">need to act on.</span>
              </>
            }
            description="Bin Smart has exactly three account roles. Each one gets the tools and visibility for its job — nothing more, nothing confusing."
          />

          <ul className="mt-10 grid gap-4 lg:grid-cols-3">
            {ROLES.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.role} className="h-full">
                  <Reveal delay={index * 0.055} className="h-full">
                    <article className="flex h-full flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-7">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-12 items-center justify-center rounded-2xl ring-1 ring-foreground/10",
                            item.tile,
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">
                          {item.role}
                        </span>
                      </div>
                      <p className="mt-6 text-xs font-medium tracking-[0.14em] text-primary uppercase">
                        {item.eyebrow}
                      </p>
                      <h3 className="mt-2 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em]">
                        {item.role} role
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        id="where-we-start"
        aria-labelledby="where-we-start-title"
        className="pb-6 sm:pb-8"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="grid gap-6 rounded-[2.5rem] bg-card p-6 ring-1 ring-foreground/10 sm:p-9 lg:grid-cols-12 lg:items-center lg:gap-10">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground">
                <MapPinIcon aria-hidden="true" className="size-3.5 text-primary" />
                Dhaka-first · Active areas only
              </p>
              <h2
                id="where-we-start-title"
                className="mt-4 font-display text-3xl leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-4xl"
              >
                We&apos;d rather list real neighbourhoods than claim the whole
                city.
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Bin Smart starts in Dhaka, and the Service Area Finder only
                shows neighbourhoods that are actually open for collection.
                New areas and materials appear as operations adds them — the
                catalog stays honest about coverage.
              </p>
              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/#service-area-finder"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                  )}
                >
                  Check active pickup areas
                  <ArrowRightIcon aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-[2rem] bg-[#10231B] p-5 text-[#F6F2E8] sm:p-6">
                <p className="metric text-[10px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                  How we grow
                </p>
                <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#F6F2E8]/80">
                  {[
                    "Open a material stream in the live waste catalog.",
                    "Activate a neighbourhood in the pickup area list.",
                    "Keep every price, example and outcome visible in the same place.",
                  ].map((line, index) => (
                    <li key={line} className="flex items-start gap-3">
                      <span className="metric mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#C9F26B] text-[10px] font-semibold text-[#10231B]">
                        {index + 1}
                      </span>
                      {line}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PublicCtaBand
        eyebrow="Join the loop"
        title={
          <>
            Cleaner streets start with{" "}
            <span className="text-[#C9F26B]">one clear handover.</span>
          </>
        }
        description="See which materials are live, check your neighbourhood and request a pickup when you're ready."
        secondary={{ href: "/services", label: "Explore services" }}
      />
    </div>
  );
}
