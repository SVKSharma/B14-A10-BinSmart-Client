"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcwIcon } from "lucide-react";
import "./globals.css";

/**
 * Last-resort boundary for failures in the root layout. It replaces the root
 * layout entirely, so it owns <html>/<body>, imports global styles itself and
 * avoids router-dependent components.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full">
      <head>
        <title>Something went wrong · Bin Smart</title>
      </head>
      <body className="min-h-full bg-background font-sans text-foreground antialiased">
        <div className="relative isolate flex min-h-svh flex-col overflow-hidden bg-background">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 -right-32 -z-10 size-[480px] rounded-full bg-signal/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 -left-32 -z-10 size-[420px] rounded-full bg-primary/10 blur-3xl"
          />

          <a
            href="#global-error-main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
          >
            Skip to main content
          </a>

          <header className="px-5 py-5 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="inline-flex items-center gap-2.5 font-display text-[1.375rem] leading-none font-semibold tracking-[-0.035em]">
                Bin <span className="text-primary">Smart</span>
              </span>
            </Link>
          </header>

          <main
            id="global-error-main"
            tabIndex={-1}
            className="flex flex-1 items-center px-5 pb-16 outline-none sm:px-8"
          >
            <div className="mx-auto grid w-full max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
              <div className="max-w-xl">
                <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase ring-1 ring-foreground/10">
                  <span className="size-1.5 rounded-full bg-clay" aria-hidden="true" />
                  Application error
                </p>

                <div className="mt-6 flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20 ring-inset">
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-6">
                      <path
                        d="M12 8.5v4.2M12 16.2v.2M10.3 4.2 2.9 17a2 2 0 0 0 1.7 3h14.8a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="text-sm text-muted-foreground">Error 500</span>
                </div>

                <h1 className="mt-4 font-display text-[2.5rem] leading-[1.04] font-semibold tracking-[-0.04em] text-foreground sm:text-6xl">
                  The app hit an unexpected stop.
                </h1>
                <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                  A critical part of Bin Smart failed to load. Try again — if the
                  page stays stuck, reload the app in a moment.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => retry()}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <RotateCcwIcon aria-hidden="true" className="size-4" />
                    Try again
                  </button>
                  <Link
                    href="/"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border px-6 text-base font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    Back to home
                  </Link>
                </div>
              </div>

              <div aria-hidden="true" className="relative hidden select-none lg:block">
                <span className="block text-right font-mono text-[13rem] leading-none font-semibold tracking-[-0.08em] text-primary/10">
                  500
                </span>
                <span className="absolute right-4 bottom-6 h-1.5 w-28 rounded-full bg-signal" />
              </div>
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
