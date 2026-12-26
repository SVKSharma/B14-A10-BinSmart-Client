import { StatusBadge } from "@/components/ui/status-badge";
import {
  getPaymentStatusMeta,
  getRequestStatusMeta,
} from "@/lib/request-status";

/**
 * Request lifecycle badge shared by customer request pages. Status is always
 * icon + text (never colour-only); unknown statuses stay neutral.
 */
export function RequestStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const meta = getRequestStatusMeta(status);
  const Icon = meta.icon;
  return (
    <StatusBadge
      tone={meta.tone}
      icon={<Icon aria-hidden="true" />}
      className={className}
    >
      {meta.label}
    </StatusBadge>
  );
}

/** Payment status badge for request summary/detail rows. */
export function PaymentStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const meta = getPaymentStatusMeta(status);
  const Icon = meta.icon;
  return (
    <StatusBadge
      tone={meta.tone}
      icon={<Icon aria-hidden="true" />}
      className={className}
    >
      {meta.label}
    </StatusBadge>
  );
}
