import Link from "next/link";
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CheckIcon,
  MailIcon,
} from "lucide-react";
import { cn } from "cn";
import { PickupCtaButton } from "@/components/public/pickup-cta-button";
import { buttonVariants } from "@/components/ui/button";
import { PUBLIC_CONTACT } from "@/lib/public-config";
import { CLOSING_PROMISES } from "@/lib/public-content";

/** Section 14: full-bleed ink closing CTA with a lime route sweep. */
export function HomeClosingCta() {
  return (
    <section
      aria-labelledby="home-closing-title"
      className="relative isolate overflow-hidden bg-[#10231B] text-[#F6F2E8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(201,242,107,0.16),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(114,199,217,0.1),transparent_40%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-[#155E43]/50 blur-3xl animate-cta-glow"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMaxYMid slice"
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[56%] opacity-55 lg:block"
      >
        <path
          d="M-40 360 C 260 250, 460 420, 760 300 S 1240 190, 1500 270"
          fill="none"
          stroke="#C9F26B"
          strokeWidth="2"
          strokeDasharray="8 14"
          strokeLinecap="round"
        />
        <circle cx="760" cy="300" r="7" fill="#C9F26B" />
        <circle cx="760" cy="300" r="18" fill="none" stroke="#C9F26B" strokeOpacity="0.35" />
        <circle cx="1180" cy="228" r="5" fill="#72C7D9" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -bottom-10 hidden font-display text-[11rem] leading-none font-semibold tracking-[-0.07em] text-[#F6F2E8]/[0.04] select-none lg:block"
      >
        Bin Smart
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
        <div className="max-w-3xl">
          <p className="metric inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
            <span
              aria-hidden="true"
              className="relative flex size-2.5 items-center justify-center"
            >
              <span className="absolute inline-flex size-full rounded-full bg-[#C9F26B]/50 animate-live-ping" />
              <span className="relative inline-flex size-2.5 rounded-full bg-[#C9F26B]" />
            </span>
            14 · Join the loop
          </p>
          <h2
            id="home-closing-title"
            className="mt-4 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.045em] text-balance text-[#F6F2E8] sm:text-5xl lg:text-6xl"
          >
            Join us to make your city clean —{" "}
            <span className="text-[#C9F26B]">one doorstep at a time.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F6F2E8]/70 sm:text-lg">
            Your waste has a next stop. Request a pickup, follow every handover
            and watch what leaves your door return as material.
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
              Check your area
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

          <ul className="relative mt-9 flex flex-col gap-2.5 rounded-2xl border border-[#F6F2E8]/10 bg-[#10231B]/75 px-4 py-4 text-sm text-[#F6F2E8]/75 backdrop-blur-sm sm:flex-row sm:flex-wrap sm:gap-x-7 sm:px-5">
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
      </div>
    </section>
  );
}
