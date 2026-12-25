import type { ReactNode } from "react";
import { cn } from "cn";

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info" | "signal";

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-muted text-foreground ring-border",
  success: "bg-primary/10 text-primary ring-primary/25",
  warning: "bg-clay/15 text-foreground ring-clay/40",
  danger: "bg-destructive/10 text-destructive ring-destructive/25",
  info: "bg-sky/30 text-foreground ring-sky/50",
  signal: "bg-signal text-signal-foreground ring-transparent",
};

interface StatusBadgeProps {
  tone: StatusTone;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Status is never colour-only: every badge pairs its tone with an icon and text.
 */
export function StatusBadge({ tone, icon, children, className }: StatusBadgeProps) {
  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
}
