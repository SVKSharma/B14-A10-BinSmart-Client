import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { cn } from "cn";

interface ErrorStateProps {
  code: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  actions: ReactNode;
  footnote?: ReactNode;
  className?: string;
}

/**
 * Shared editorial layout for 404, 500, sign-in-required and access-denied
 * screens. Purely presentational so it works in server and client trees.
 */
export function ErrorState({
  code,
  eyebrow,
  title,
  description,
  icon,
  actions,
  footnote,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "relative isolate flex min-h-svh flex-col overflow-hidden bg-background",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[480px] rounded-full bg-signal/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-32 -z-10 size-[420px] rounded-full bg-primary/10 blur-3xl"
      />

      <a
        href="#error-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
      >
        Skip to main content
      </a>

      <header className="px-5 py-5 sm:px-8">
        <Link
          href="/"
          aria-label="Bin Smart home"
          className="inline-flex rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <BrandLogo />
        </Link>
      </header>

      <main
        id="error-main"
        tabIndex={-1}
        className="flex flex-1 items-center px-5 pb-16 outline-none sm:px-8"
      >
        <div className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase ring-1 ring-foreground/10">
              <span className="size-1.5 rounded-full bg-clay" aria-hidden="true" />
              {eyebrow}
            </p>

            <div className="mt-6 flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 ring-inset [&_svg]:size-6">
                {icon}
              </span>
              <span className="metric text-sm text-muted-foreground">
                Error {code}
              </span>
            </div>

            <h1 className="mt-4 font-display text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.04em] text-foreground sm:text-6xl">
              {title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>

            {footnote ? (
              <p className="metric mt-6 text-xs text-muted-foreground">{footnote}</p>
            ) : null}
          </div>

          <div
            aria-hidden="true"
            className="relative hidden select-none lg:block"
          >
            <span className="metric block text-right font-mono text-[13rem] leading-none font-semibold tracking-[-0.08em] text-primary/10">
              {code}
            </span>
            <span className="absolute right-4 bottom-6 h-1.5 w-28 rounded-full bg-signal" />
          </div>
        </div>
      </main>
    </div>
  );
}
