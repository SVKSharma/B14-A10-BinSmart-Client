import {
  BanIcon,
  CheckIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDollarSignIcon,
  CircleOffIcon,
  ClockIcon,
  KeyRoundIcon,
} from "lucide-react";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import { operatorPaymentStatusLabel } from "@/lib/admin-operators";

/** Active/inactive operator badge with an icon so status is never colour-only. */
export function OperatorStatusBadge({ active }: { active: boolean }) {
  return active ? (
    <StatusBadge tone="success" icon={<CheckIcon aria-hidden="true" />}>
      Active
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" icon={<CircleOffIcon aria-hidden="true" />}>
      Inactive
    </StatusBadge>
  );
}

/**
 * Whether the operator still has to replace the admin-issued temporary
 * password before any protected route responds.
 */
export function OperatorPasswordBadge({
  mustChangePassword,
}: {
  mustChangePassword: boolean;
}) {
  return mustChangePassword ? (
    <StatusBadge tone="warning" icon={<KeyRoundIcon aria-hidden="true" />}>
      Temp password
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" icon={<CheckIcon aria-hidden="true" />}>
      Password set
    </StatusBadge>
  );
}

const PAYMENT_STATUS_TONE: Record<string, StatusTone> = {
  UNPAID: "neutral",
  PENDING: "warning",
  PAID: "success",
  FAILED: "danger",
};

function paymentStatusIcon(status: string) {
  if (status === "PAID") return <CircleCheckIcon aria-hidden="true" />;
  if (status === "PENDING") return <ClockIcon aria-hidden="true" />;
  if (status === "FAILED") return <CircleAlertIcon aria-hidden="true" />;
  if (status === "UNPAID") return <CircleDollarSignIcon aria-hidden="true" />;
  return <BanIcon aria-hidden="true" />;
}

/** Payment status badge for a request summary; unknown values stay neutral. */
export function PaymentStatusBadge({ status }: { status: string }) {
  const tone = PAYMENT_STATUS_TONE[status] ?? "neutral";
  return (
    <StatusBadge tone={tone} icon={paymentStatusIcon(status)}>
      {operatorPaymentStatusLabel(status)}
    </StatusBadge>
  );
}
