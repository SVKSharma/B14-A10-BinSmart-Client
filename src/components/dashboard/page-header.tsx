import type { ReactNode } from "react";
import { cn } from "cn";

interface PageHeaderProps {
  /** Small uppercase eyebrow above the title (e.g. workspace name). */
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Primary/secondary actions rendered on the right on desktop. */
  actions?: ReactNode;
  className?: string;
}

/**
 * Consistent page heading for every dashboard route: eyebrow, display title,
 * supporting copy and an optional action cluster. Server- and client-safe.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      data-slot="page-header"
      className={cn(
        "flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between",
        className,
      )}
    >
      <div className="min-w-0 max-w-2xl">
        {eyebrow ? (
          <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 font-display text-[1.75rem] leading-[1.08] font-semibold tracking-[-0.035em] text-foreground sm:text-[2.25rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}
