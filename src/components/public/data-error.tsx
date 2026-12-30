import { CircleAlertIcon } from "lucide-react";
import { PublicRetryButton } from "@/components/public/retry-button";

interface PublicDataErrorProps {
  title: string;
  message: string;
}

/** Honest inline error for a public catalog section that failed to load. */
export function PublicDataError({ title, message }: PublicDataErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-destructive/25 bg-card p-5 sm:flex-row sm:items-center sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive"
        >
          <CircleAlertIcon className="size-5" />
        </span>
        <div>
          <p className="font-display text-lg leading-tight font-semibold tracking-[-0.02em] text-foreground">
            {title}
          </p>
          <p className="mt-1 text-sm leading-relaxed font-medium text-muted-foreground">
            {message}
          </p>
        </div>
      </div>
      <PublicRetryButton />
    </div>
  );
}
