import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRightIcon, RecycleIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";

interface PublicCtaBandProps {
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  pickupLabel?: string;
  secondary?: {
    href: string;
    label: string;
  };
}

/**
 * Shared closing call-to-action on public inner pages. Uses the role-aware
 * pickup CTA so guests register first, customers head to the wizard and staff
 * return to their own role workspace.
 */
export function PublicCtaBand({
  eyebrow = "Ready when you are",
  title,
  description,
  pickupLabel = "Request Pickup",
  secondary,
}: PublicCtaBandProps) {
  return (
    <section
      aria-labelledby="public-cta-title"
      className="py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-[#155E43] px-6 py-10 text-[#F6F2E8] ring-1 ring-[#10231B]/10 sm:px-10 sm:py-12 lg:px-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 -z-10 size-72 rounded-full border-[28px] border-[#C9F26B]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-12 -z-10 size-56 rounded-full border-[22px] border-[#F6F2E8]/10"
          />

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="metric inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.18em] text-[#C9F26B] uppercase">
                <RecycleIcon aria-hidden="true" className="size-4" />
                {eyebrow}
              </p>
              <h2
                id="public-cta-title"
                className="mt-4 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:text-4xl lg:text-[2.75rem]"
              >
                {title}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed font-medium text-[#F6F2E8]/85 sm:text-base">
                {description}
              </p>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
              <PickupCtaButton
                label={pickupLabel}
                className="bg-[#C9F26B] text-[#10231B] hover:bg-[#C9F26B]/90 focus-visible:ring-[#F6F2E8] focus-visible:ring-offset-[#155E43]"
              />
              {secondary ? (
                <Link
                  href={secondary.href}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "border-[#F6F2E8]/25 bg-transparent text-[#F6F2E8] hover:bg-[#F6F2E8]/10 focus-visible:ring-[#F6F2E8] focus-visible:ring-offset-[#155E43]",
                  )}
                >
                  {secondary.label}
                  <ArrowRightIcon aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
