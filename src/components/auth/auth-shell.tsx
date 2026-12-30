"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import {
  ArrowLeftIcon,
  LockKeyholeIcon,
  MousePointer2Icon,
  RecycleIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";
import { BrandMark } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { GreenCursor } from "@/components/fx/green-cursor";
import { SignalField } from "@/components/fx/signal-field";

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
 * The Signal Field auth shell: a living ink-green field note on the left and
 * a calm, theme-aware access console on the right. Below desktop width the
 * field folds into a compact cover strip so the form stays immediately usable.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const wide = pathname.startsWith("/register");

  return (
    <div
      ref={rootRef}
      data-auth-shell=""
      className="auth-shell relative min-h-svh bg-background lg:grid lg:h-svh lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:overflow-hidden"
    >
      <a
        href="#auth-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
      >
        Skip to main content
      </a>

      <aside className="auth-field relative isolate flex min-h-[13.5rem] shrink-0 flex-col overflow-hidden bg-[#071712] text-[#F6F2E8] sm:min-h-[15rem] lg:h-svh lg:min-h-0 lg:px-12 lg:py-10 xl:px-16 xl:py-12">
        <SignalField />
        <div aria-hidden="true" className="auth-field__vignette" />

        {/* Compact cover strip for phones and tablets. */}
        <div className="relative z-10 flex h-full flex-1 flex-col justify-between gap-5 p-5 sm:p-7 lg:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#071712]"
            >
              <BrandMark className="size-8" />
              <span className="font-display text-[1.2rem] leading-none font-semibold tracking-[-0.035em]">
                Bin <span className="text-[#C9F26B]">Smart</span>
              </span>
            </Link>
          </div>
          <div className="max-w-sm space-y-2">
            <p className="metric text-[10px] font-medium tracking-[0.2em] text-[#C9F26B] uppercase">
              Circular City Field Notes
            </p>
            <p className="font-display text-[1.8rem] leading-[1.02] font-semibold tracking-[-0.04em] text-balance sm:text-[2.1rem]">
              Every bin has a{" "}
              <span className="relative isolate inline-block px-1 text-[#10231B]">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-[8%] bottom-[2%] -z-10 -rotate-1 rounded-[0.12em] bg-[#C9F26B]"
                />
                next stop.
              </span>
            </p>
          </div>
        </div>

        {/* Full field-note panel on desktop. */}
        <div className="relative z-10 hidden h-full flex-col justify-between gap-8 lg:flex">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#C9F26B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#071712]"
            >
              <BrandMark className="size-10" />
              <span className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.035em]">
                Bin <span className="text-[#C9F26B]">Smart</span>
              </span>
            </Link>
          </div>

          <div className="max-w-[34rem]">
            <p className="metric flex items-center gap-2.5 text-[11px] font-medium tracking-[0.24em] text-[#C9F26B] uppercase">
              <span aria-hidden="true" className="h-px w-7 bg-[#C9F26B]/60" />
              Circular City Field Notes
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.65rem,3.55vw,4.05rem)] leading-[0.98] font-semibold tracking-[-0.045em] text-balance">
              Every bin has a{" "}
              <span className="relative isolate inline-block px-1.5 text-[#10231B]">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-[9%] bottom-[3%] -z-10 -rotate-1 rounded-[0.12em] bg-[#C9F26B]"
                />
                next stop.
              </span>
            </h1>
            <p className="mt-5 max-w-[42ch] text-[0.95rem] leading-relaxed text-[#F6F2E8]/76 xl:text-base">
              Track recyclable waste from your doorstep to the centre that gives
              it a second life — with verified weights and payments at every
              handover.
            </p>

            <ol className="auth-route relative mt-8 space-y-3.5 pl-0">
              <span
                aria-hidden="true"
                className="absolute top-4 bottom-4 left-[15px] w-px bg-gradient-to-b from-[#C9F26B]/55 via-[#C9F26B]/16 to-transparent"
              />
              <span aria-hidden="true" className="auth-rail-packet" />
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="relative flex items-start gap-3.5">
                    <span className="relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#C9F26B]/30 bg-[#071712] text-[#C9F26B] shadow-[0_0_24px_-7px_rgba(201,242,107,0.55)]">
                      <Icon aria-hidden="true" className="size-3.5" />
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm leading-none font-medium text-[#F6F2E8]">
                          {step.title}
                        </span>
                        <span className="metric text-[9px] tracking-[0.16em] text-[#C9F26B]/55">
                          0{index + 1}
                        </span>
                      </span>
                      <span className="mt-1 block max-w-[36ch] text-[13px] leading-relaxed text-[#F6F2E8]/58">
                        {step.detail}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="flex items-center justify-end gap-4 border-t border-[#F6F2E8]/12 pt-5">
            <p className="inline-flex items-center gap-2 text-[11px] text-[#F6F2E8]/55">
              <MousePointer2Icon aria-hidden="true" className="size-3.5 text-[#C9F26B]" />
              Move to wake the field
            </p>
          </div>
        </div>
      </aside>

      <div className="auth-stage relative flex min-h-svh flex-col lg:h-svh lg:min-h-0 lg:overflow-y-auto">
        <header className="relative z-20 flex h-16 shrink-0 items-center justify-between gap-3 px-4 sm:h-[4.4rem] sm:px-8 lg:px-10">
          <p className="inline-flex items-center gap-2 text-muted-foreground">
            <LockKeyholeIcon aria-hidden="true" className="size-3.5 text-primary" />
            <span className="metric text-[10px] tracking-[0.18em] uppercase">
              Secure access
            </span>
          </p>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-muted-foreground hover:text-foreground",
              )}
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
          className="relative z-10 flex flex-1 items-center justify-center px-4 pt-2 pb-9 outline-none sm:px-8 lg:px-10 lg:pt-1 lg:pb-6"
        >
          <div
            className={cn(
              "auth-console-wrap relative w-full",
              wide ? "max-w-xl" : "max-w-md",
            )}
          >
            <span aria-hidden="true" className="auth-corner auth-corner--tl" />
            <span aria-hidden="true" className="auth-corner auth-corner--tr" />
            <span aria-hidden="true" className="auth-corner auth-corner--bl" />
            <span aria-hidden="true" className="auth-corner auth-corner--br" />
            <div className="auth-console relative overflow-hidden rounded-[1.85rem] p-5 sm:p-7 lg:p-8">
              <div className="relative">{children}</div>
            </div>
          </div>
        </main>

        <footer className="relative z-10 px-4 pb-5 text-center text-[11px] leading-relaxed text-muted-foreground/75 sm:px-8">
          By continuing you agree to Bin Smart&apos;s fair-use and privacy
          practices.
        </footer>
      </div>

      <GreenCursor rootRef={rootRef} />
    </div>
  );
}
