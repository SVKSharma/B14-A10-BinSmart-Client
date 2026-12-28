"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeftIcon, RecycleIcon, ShieldCheckIcon, TruckIcon } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const STEPS = [
  {
    icon: TruckIcon,
    title: "Request a pickup",
    detail: "Pick a waste category and a collection window that suits you.",
  },
  {
    icon: RecycleIcon,
    title: "We collect & weigh",
    detail: "A verified operator logs the weight and sends it to a recycling centre.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Pay after verification",
    detail: "Your total is confirmed before you pay through a secure checkout.",
  },
] as const;

/**
 * Split editorial shell for auth screens: a fixed ink field-notes panel with
 * the material loop, and a calm form column that holds the theme toggle.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <a
        href="#auth-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
      >
        Skip to main content
      </a>
      <aside className="relative isolate hidden overflow-hidden bg-[#10231B] text-[#F6F2E8] lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-11">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 200 200"
          className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[420px] opacity-25"
        >
          <circle
            cx="100"
            cy="100"
            r="86"
            fill="none"
            stroke="#C9F26B"
            strokeWidth="1.5"
            strokeDasharray="6 9"
          />
          <circle
            cx="100"
            cy="100"
            r="58"
            fill="none"
            stroke="#C9F26B"
            strokeWidth="1.5"
          />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-28 -z-10 size-[380px] rounded-full bg-[#155E43] opacity-70 blur-3xl"
        />

        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#10231B]"
        >
          <BrandMark className="size-10" />
          <span className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.035em]">
            Bin <span className="text-[#C9F26B]">Smart</span>
          </span>
        </Link>

        <div className="max-w-md space-y-8">
          <div className="space-y-4">
            <p className="metric text-xs font-medium tracking-[0.22em] text-[#C9F26B] uppercase">
              Circular City Field Notes
            </p>
            <h2 className="font-display text-[2.6rem] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
              Every bin has a{" "}
              <span className="text-[#10231B] [background-image:linear-gradient(to_bottom,transparent_10%,#C9F26B_10%,#C9F26B_92%,transparent_92%)] [box-decoration-break:clone] px-1">
                next stop.
              </span>
            </h2>
            <p className="text-base leading-relaxed text-[#F6F2E8]/85">
              Track recyclable waste from your doorstep to the centre that gives
              it a second life — with verified weights and payments at every
              handover.
            </p>
          </div>

          <ol className="space-y-4 border-t border-[#F6F2E8]/15 pt-7">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex items-start gap-3.5">
                <span className="metric mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F6F2E8]/10 text-[11px] text-[#C9F26B] ring-1 ring-[#F6F2E8]/20 ring-inset">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-[#F6F2E8]">
                    {step.title}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[#F6F2E8]/65">
                    {step.detail}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="metric text-[11px] tracking-[0.14em] text-[#F6F2E8]/65 uppercase">
          Smart Waste Collection &amp; Recycling
        </p>
      </aside>

      <div className="flex min-h-svh flex-col">
        <header className="flex items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <Link
              href="/"
              aria-label="Bin Smart home"
              className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <BrandMark className="size-9" />
            </Link>
          </div>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-muted-foreground")}
            >
              <ArrowLeftIcon aria-hidden="true" />
              Home
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main
          id="auth-main"
          tabIndex={-1}
          className="flex flex-1 items-center justify-center px-4 pt-4 pb-12 outline-none sm:px-8"
        >
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-4 pb-6 text-center text-xs text-muted-foreground sm:px-8">
          By continuing you agree to Bin Smart&apos;s fair-use and privacy
          practices.
        </footer>
      </div>
    </div>
  );
}
