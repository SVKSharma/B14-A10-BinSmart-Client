import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRightIcon,
  ClipboardCheckIcon,
  MapPinIcon,
  ScaleIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { PublicCtaBand } from "@/components/public/public-cta-band";
import { PublicPageHero } from "@/components/public/public-page-hero";
import { ServicesCatalogSection } from "@/components/public/services-catalog";
import { SectionIntro } from "@/components/public/section-intro";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore Bin Smart doorstep waste collection services built from the live active waste catalog — descriptions, accepted examples, per-kilogram rates and Request Pickup.",
};

const SERVICE_PROMISES = [
  {
    number: "01",
    icon: TruckIcon,
    title: "Built from the live catalog",
    description:
      "Every service card is an active waste category, so descriptions, accepted examples and rates stay in step with what operations actually collects.",
    tile: "bg-signal text-signal-foreground",
  },
  {
    number: "02",
    icon: ScaleIcon,
    title: "Weight first, then price",
    description:
      "The catalog shows the rate per kilogram. The final amount follows the verified weight recorded at handover — not an estimate.",
    tile: "bg-sky text-sky-foreground",
  },
  {
    number: "03",
    icon: ClipboardCheckIcon,
    title: "One visible status trail",
    description:
      "Requests move through approval, pickup, payment and processing. Each step is recorded so you know where your material went next.",
    tile: "bg-clay text-clay-foreground",
  },
] as const;

function ServicesHeroCard() {
  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-[#10231B] p-5 text-[#F6F2E8] shadow-[0_30px_70px_-38px_rgba(16,35,27,0.7)] ring-1 ring-foreground/10 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-12 size-44 rounded-full bg-[#C9F26B]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-14 size-48 rounded-full border-[22px] border-[#155E43]"
      />

      <div className="relative">
        <p className="metric inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
          <ShieldCheckIcon aria-hidden="true" className="size-4" />
          Field note · Pickup service
        </p>
        <h2 className="mt-4 max-w-xs font-display text-3xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance">
          A simple service, start to second life.
        </h2>

        <div className="relative mt-6 rounded-[1.75rem] bg-[#F6F2E8] p-4 text-[#10231B] shadow-lg ring-1 ring-[#10231B]/10 sm:p-5">
          <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#10231B]/55 uppercase">
            What you can expect
          </p>
          <ul className="mt-3 space-y-3">
            {[
              "Choose the active material streams you have ready.",
              "Check that your neighbourhood is an active pickup area.",
              "Pay for the verified weight recorded at handover.",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5 text-sm leading-snug">
                <span
                  aria-hidden="true"
                  className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#C9F26B] ring-1 ring-[#10231B]/15"
                >
                  <span className="size-1.5 rounded-full bg-[#155E43]" />
                </span>
                {line}
              </li>
            ))}
          </ul>
          <Link
            href="/#service-area-finder"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-[#155E43] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-[#155E43] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F2E8] focus-visible:outline-none"
          >
            <MapPinIcon aria-hidden="true" className="size-3.5" />
            Check active pickup areas
            <ArrowRightIcon aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * `/services` — waste management services offered by the platform, described
 * through live active waste categories rather than a separate hardcoded
 * service system.
 */
export default function ServicesPage() {
  return (
    <div data-slot="services-page">
      <PublicPageHero
        eyebrow="Services · Circular City Field Notes"
        title={
          <>
            Doorstep collection for every{" "}
            <span className="marker-highlight">active material.</span>
          </>
        }
        description="Bin Smart turns each active waste category into a clear pickup service: you request it, a verified operator collects it and the material moves on to sorting and recycling."
        actions={
          <>
            <PickupCtaButton label="Request Pickup" />
            <Link
              href="/waste-categories"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Browse waste categories
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </>
        }
        aside={<ServicesHeroCard />}
      />

      <ServicesCatalogSection />

      <section
        aria-labelledby="service-promises-title"
        className="py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <SectionIntro
            id="service-promises-title"
            eyebrow="02 · How our service works"
            title={
              <>
                Clear rules, recorded{" "}
                <span className="marker-highlight">at every handover.</span>
              </>
            }
            description="The same three promises sit behind every collection service in the catalog."
          />

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {SERVICE_PROMISES.map((promise, index) => {
              const Icon = promise.icon;
              return (
                <li key={promise.number} className="h-full">
                  <Reveal delay={index * 0.055} className="h-full">
                    <article className="flex h-full flex-col rounded-[2rem] bg-card p-6 text-card-foreground ring-1 ring-foreground/10 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-12 items-center justify-center rounded-2xl ring-1 ring-foreground/10",
                            promise.tile,
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                        <span className="metric text-[11px] font-medium tracking-[0.18em] text-muted-foreground/70">
                          {promise.number}
                        </span>
                      </div>
                      <h3 className="mt-6 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                        {promise.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        {promise.description}
                      </p>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <PublicCtaBand
        eyebrow="Ready for a pickup?"
        title={
          <>
            Pick a material stream and{" "}
            <span className="text-[#C9F26B]">start the handover.</span>
          </>
        }
        description="Choose Request Pickup to continue from your role dashboard — guests register first, then head straight to the customer pickup flow."
        secondary={{ href: "/waste-categories", label: "Compare categories" }}
      />
    </div>
  );
}
