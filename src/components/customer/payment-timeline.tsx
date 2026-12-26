import { cn } from "cn";
import {
  getPaymentTimelineMeta,
  type CustomerPaymentTimelineEntry,
} from "@/lib/payments";
import type { StatusTone } from "@/components/ui/status-badge";
import { formatDhakaDateTime } from "@/lib/format";

const TONE_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-muted text-foreground ring-border",
  success: "bg-primary/10 text-primary ring-primary/25",
  warning: "bg-clay/15 text-foreground ring-clay/40",
  danger: "bg-destructive/10 text-destructive ring-destructive/25",
  info: "bg-sky/30 text-foreground ring-sky/50",
  signal: "bg-signal text-signal-foreground ring-transparent",
};

/** Ascending server-recorded attempt timeline (oldest first, stable). */
export function PaymentAttemptTimeline({
  timeline,
}: {
  timeline: CustomerPaymentTimelineEntry[];
}) {
  if (timeline.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No attempt events recorded yet.
      </p>
    );
  }

  const ordered = timeline
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const diff =
        new Date(a.entry.at).getTime() - new Date(b.entry.at).getTime();
      return diff !== 0 ? diff : a.index - b.index;
    })
    .map(({ entry }) => entry);

  return (
    <ol className="space-y-0" data-slot="payment-timeline">
      {ordered.map((entry, index) => {
        const meta = getPaymentTimelineMeta(entry.type);
        const EntryIcon = meta.icon;
        const isLast = index === ordered.length - 1;
        return (
          <li
            key={`${entry.type}-${entry.at}-${index}`}
            data-slot="payment-timeline-entry"
            data-timeline-type={entry.type}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full ring-1",
                  TONE_DOT_CLASSES[meta.tone],
                )}
              >
                <EntryIcon className="size-4" />
              </span>
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="my-1 w-px flex-1 bg-border"
                />
              ) : null}
            </div>
            <div className={cn("min-w-0 flex-1", !isLast && "pb-4")}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-sm font-medium break-words text-foreground">
                  {meta.label}
                </p>
                <time
                  dateTime={entry.at}
                  className="metric text-xs whitespace-nowrap text-muted-foreground"
                >
                  {formatDhakaDateTime(entry.at)}
                </time>
              </div>
              {entry.message ? (
                <p className="mt-1 text-sm leading-relaxed break-words text-muted-foreground">
                  {entry.message}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
