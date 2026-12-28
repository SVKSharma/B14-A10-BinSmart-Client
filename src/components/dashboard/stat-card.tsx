import type { ReactNode } from "react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

type StatTone = "neutral" | "signal" | "clay" | "sky" | "primary";

const TONE_ICON_BG: Record<StatTone, string> = {
  neutral: "bg-muted text-foreground",
  signal: "bg-signal text-signal-foreground",
  clay: "bg-clay text-clay-foreground",
  sky: "bg-sky text-sky-foreground",
  primary: "bg-primary/10 text-primary",
};

interface StatCardProps {
  label: string;
  /** Pre-formatted value (money from poisha, kg from grams, counted numbers). */
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  tone?: StatTone;
  /** Show a skeleton instead of a value while data loads. Never show fake numbers. */
  loading?: boolean;
  className?: string;
}

/**
 * KPI tile for real dashboard data. Values are always passed in from live
 * server responses; loading renders a skeleton, never placeholder metrics.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
  loading = false,
  className,
}: StatCardProps) {
  return (
    <div
      data-slot="stat-card"
      aria-busy={loading || undefined}
      className={cn(
        "flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        {icon ? (
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
              TONE_ICON_BG[tone],
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        ) : null}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-3 w-32" />
          <span className="sr-only">Loading {label}</span>
        </>
      ) : (
        <>
          <p className="metric text-[1.75rem] leading-none font-medium tracking-[-0.02em] text-foreground">
            {value}
          </p>
          {hint ? (
            <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>
          ) : null}
        </>
      )}
    </div>
  );
}
