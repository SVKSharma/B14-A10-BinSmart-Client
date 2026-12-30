import Link from "next/link";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CheckIcon,
  MailIcon,
} from "lucide-react";
import { cn } from "cn";
import { FieldBackdrop } from "@/components/fx/field-backdrop";
import { ClosingRouteScene } from "@/components/public/closing-route-scene";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { buttonVariants } from "@/components/ui/button";
import { PUBLIC_CONTACT } from "@/lib/public-config";
import { CLOSING_PROMISES } from "@/lib/public-content";

/** Section 14: full-bleed ink closing CTA with a lime route sweep. */
export function HomeClosingCta() {
  return (
    <section
      aria-labelledby="home-closing-title"
      data-field-tone="dark"
      className="field-zone relative isolate overflow-hidden bg-[#10231B] text-[#F6F2E8]"
    >
      <FieldBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(201,242,107,0.16),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(114,199,217,0.1),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-[#155E43]/50 blur-3xl animate-cta-glow"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="max-w-3xl lg:col-span-6">
            <p className="metric inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
              <span
                aria-hidden="true"
                className="relative flex size-2.5 items-center justify-center"
              >
                <span className="absolute inline-flex size-full rounded-full bg-[#C9F26B]/50 animate-live-ping" />
                <span className="relative inline-flex size-2.5 rounded-full bg-[#C9F26B]" />
              </span>
              14 · Get started
            </p>
            <h2
              id="home-closing-title"
              className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-[#F6F2E8] sm:text-5xl"
            >
              Clear the clutter.{" "}
              <span className="text-[#C9F26B]">Keep materials in use.</span>
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F6F2E8]/70 sm:text-lg">
              Request a pickup in minutes, follow every step and see exactly
              where your materials go next.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <PickupCtaButton
                className="w-full bg-[#C9F26B] text-[#10231B] hover:bg-[#D8FA8A] sm:w-auto"
              />
              <a
                href="#service-area-finder"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full border-[#F6F2E8]/25 bg-transparent text-[#F6F2E8] hover:border-[#C9F26B] hover:bg-[#F6F2E8]/5 hover:text-[#C9F26B] sm:w-auto",
                )}
              >
                <ArrowDownIcon aria-hidden="true" />
                Find your area
              </a>
              <Link
                href={`mailto:${PUBLIC_CONTACT.email}?subject=Partner%20with%20Bin%20Smart`}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full px-2 py-2 text-sm font-medium text-[#F6F2E8]/75 underline-offset-4 transition-colors hover:text-[#C9F26B] hover:underline focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10231B] focus-visible:outline-none sm:w-auto"
              >
                <MailIcon aria-hidden="true" className="size-4" />
                Partner with Bin Smart
                <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
              </Link>
            </div>

            <ul className="relative mt-9 flex flex-col gap-2.5 rounded-2xl border border-[#F6F2E8]/10 bg-[#10231B]/75 px-4 py-4 text-sm font-medium text-[#F6F2E8]/75 backdrop-blur-sm sm:flex-row sm:flex-wrap sm:gap-x-7 sm:px-5">
              {CLOSING_PROMISES.map((promise) => (
                <li key={promise} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#C9F26B]/15 text-[#C9F26B]"
                  >
                    <CheckIcon className="size-3" />
                  </span>
                  {promise}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="premium-card premium-card-dark relative mx-auto aspect-[19/12] w-full max-w-[36rem] overflow-hidden rounded-[2rem] bg-[#0B1B15] ring-1 ring-[#F6F2E8]/10">
              <ClosingRouteScene />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-[#F6F2E8]/12 bg-[#10231B]/80 px-3 py-1.5 text-[10px] font-semibold tracking-[0.16em] text-[#F6F2E8]/85 uppercase backdrop-blur-xs"
              >
                <span className="relative flex size-1.5 items-center justify-center">
                  <span className="absolute inline-flex size-full rounded-full bg-[#C9F26B]/60 animate-live-ping" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#C9F26B]" />
                </span>
                Collection route
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
