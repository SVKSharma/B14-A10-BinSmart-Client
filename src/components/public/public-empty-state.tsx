import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface PublicEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  action?: ReactNode;
}

/** Honest shared empty state for public catalog pages with no active data. */
export function PublicEmptyState({
  icon: Icon,
  title,
  description,
  action,
}: PublicEmptyStateProps) {
  return (
    <div
      data-slot="public-empty-state"
      className="flex flex-col items-center rounded-[2rem] border border-dashed border-border bg-card px-6 py-12 text-center sm:py-16"
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary ring-1 ring-foreground/10"
      >
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 max-w-lg font-display text-xl font-semibold tracking-[-0.025em] text-balance sm:text-2xl">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed font-medium text-muted-foreground">
        {description}
      </p>
      {action ? (
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center">
          {action}
        </div>
      ) : null}
    </div>
  );
}
