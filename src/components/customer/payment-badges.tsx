import { StatusBadge } from "@/components/ui/status-badge";
import { getPaymentAttemptStatusMeta } from "@/lib/payments";

/**
 * Payment attempt status badge (PENDING / SUCCESS / FAILED / CANCELLED /
 * NEEDS_REVIEW). Icon + text always; unknown statuses stay neutral.
 */
export function PaymentAttemptStatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const meta = getPaymentAttemptStatusMeta(status);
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
