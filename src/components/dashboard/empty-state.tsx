import type { ReactNode } from "react";
import { cn } from "cn";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Compact variant for inside tables or side panels. */
  size?: "default" | "sm";
  className?: string;
}

/**
 * Honest empty state: explains what will appear here and the next step.
 * Never fills space with fabricated numbers or lorem ipsum rows.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  size = "default",
  className,
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/30 text-center",
        size === "sm" ? "px-4 py-6" : "px-6 py-10",
        className,
      )}
    >
      {icon ? (
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-card text-primary ring-1 ring-foreground/10 [&_svg]:size-5",
            size === "sm" ? "size-10" : "size-12",
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
      ) : null}
      <div className="max-w-sm space-y-1.5">
        <p
          className={cn(
            "font-display font-medium tracking-[-0.02em] text-foreground",
            size === "sm" ? "text-base" : "text-lg",
          )}
        >
          {title}
        </p>
        {description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
  );
}
