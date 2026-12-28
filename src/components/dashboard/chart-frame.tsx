import type { ReactNode } from "react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

interface ChartFrameProps {
  title: string;
  description?: ReactNode;
  /** Legend or summary row rendered above the chart body. */
  headerExtra?: ReactNode;
  /** Chart body. When loading, a skeleton replaces it. */
  children?: ReactNode;
  /** Honest empty message when there is no data yet. */
  empty?: ReactNode;
  loading?: boolean;
  /** Approximate chart height used for skeletons. */
  heightClassName?: string;
  className?: string;
}

/**
 * Card wrapper for dashboard charts: title, description, loading skeleton and
 * empty slot. Chart libraries render into `children`; no fabricated series.
 */
export function ChartFrame({
  title,
  description,
  headerExtra,
  children,
  empty,
  loading = false,
  heightClassName = "h-56",
  className,
}: ChartFrameProps) {
  return (
    <section
      data-slot="chart-frame"
      aria-busy={loading || undefined}
      className={cn(
        "flex flex-col gap-4 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5",
        className,
      )}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-medium tracking-[-0.02em] text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {headerExtra ? <div className="shrink-0">{headerExtra}</div> : null}
      </header>
      {loading ? (
        <>
          <div
            className={cn("flex items-end gap-2 px-2 pb-2", heightClassName)}
            aria-hidden="true"
          >
            {[45, 70, 35, 85, 60, 78, 50].map((h, index) => (
              <Skeleton key={index} className="flex-1 rounded-t-lg" style={{ height: `${h}%` }} />
            ))}
          </div>
          <span role="status" className="sr-only">
            Loading {title}…
          </span>
        </>
      ) : empty ? (
        <div
          className={cn(
            "flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 text-center text-sm text-muted-foreground",
            heightClassName,
          )}
        >
          {empty}
        </div>
      ) : (
        <div className={cn("w-full min-w-0", heightClassName)}>{children}</div>
      )}
    </section>
  );
}
