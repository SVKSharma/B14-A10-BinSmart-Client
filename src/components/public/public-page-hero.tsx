import type { ReactNode } from "react";
import { cn } from "cn";

interface PublicPageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
}

/**
 * Editorial hero for inner public pages (Services, Categories, About, legal).
 * Mirrors Home's Circular City Field Notes voice while leaving dynamic data
 * sections to stream below in their own Suspense boundaries.
 */
export function PublicPageHero({
  eyebrow,
  title,
  description,
  actions,
  aside,
}: PublicPageHeroProps) {
  return (
    <section
      aria-labelledby="page-title"
      className="relative isolate overflow-hidden border-b border-border/70"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 -z-10 size-[420px] rounded-full bg-signal/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 size-[340px] rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent"
      />

      <div
        className={cn(
          "mx-auto grid w-full max-w-7xl gap-10 px-5 pt-12 pb-14 sm:px-8 sm:pt-16 sm:pb-16 lg:gap-8 lg:pt-18 lg:pb-20",
          aside ? "lg:grid-cols-12 lg:items-center" : "lg:max-w-6xl",
        )}
      >
        <div className={aside ? "lg:col-span-7" : "max-w-4xl"}>
          <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-signal ring-1 ring-foreground/20"
            />
            {eyebrow}
          </p>

          <h1
            id="page-title"
            className="mt-5 font-display text-[2.6rem] leading-[0.97] font-semibold tracking-[-0.045em] text-balance sm:text-5xl lg:text-6xl"
          >
            {title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {description}
          </p>

          {actions ? (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {actions}
            </div>
          ) : null}
        </div>

        {aside ? (
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:ml-auto lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 -z-10 rounded-[2.8rem] border border-dashed border-primary/25"
              />
              {aside}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
