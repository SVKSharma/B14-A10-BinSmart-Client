import {
  BanIcon,
  CircleCheckIcon,
  CircleDollarSignIcon,
  ClockIcon,
  PackageCheckIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react";
import type { StatusTone } from "@/components/ui/status-badge";

/**
 * Request lifecycle from the server state machine:
 * REQUESTED → APPROVED | REJECTED | CANCELLED
 * APPROVED → SCHEDULED | CANCELLED
 * SCHEDULED → COLLECTED | CANCELLED
 * COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED
 *
 * Terminal: REJECTED, CANCELLED, COMPLETED.
 */
export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
] as const;

export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export interface RequestStatusMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
  description: string;
}

export const REQUEST_STATUS_META: Record<RequestStatus, RequestStatusMeta> = {
  REQUESTED: {
    label: "Requested",
    tone: "info",
    icon: ClockIcon,
    description: "Submitted and waiting for admin review.",
  },
  APPROVED: {
    label: "Approved",
    tone: "success",
    icon: CircleCheckIcon,
    description: "Approved and waiting for an operator schedule.",
  },
  REJECTED: {
    label: "Rejected",
    tone: "danger",
    icon: BanIcon,
    description: "Admin could not accept this request.",
  },
  CANCELLED: {
    label: "Cancelled",
    tone: "neutral",
    icon: BanIcon,
    description: "Cancelled before collection. This is final.",
  },
  SCHEDULED: {
    label: "Scheduled",
    tone: "warning",
    icon: TruckIcon,
    description: "An operator is assigned and a pickup slot is set.",
  },
  COLLECTED: {
    label: "Collected",
    tone: "signal",
    icon: PackageCheckIcon,
    description: "Waste collected and weighed; final fee pending.",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting payment",
    tone: "info",
    icon: CircleDollarSignIcon,
    description: "Final fee is ready. Payment is required.",
  },
  PAID: {
    label: "Paid",
    tone: "success",
    icon: CircleCheckIcon,
    description: "Payment confirmed by the server.",
  },
  COMPLETED: {
    label: "Completed",
    tone: "success",
    icon: CircleCheckIcon,
    description: "Recycling recorded. This is final.",
  },
};

export function isRequestStatus(value: unknown): value is RequestStatus {
  return (
    typeof value === "string" &&
    (REQUEST_STATUSES as readonly string[]).includes(value)
  );
}

/** Safe metadata lookup for raw API strings; unknown values never get a colour-only guess. */
export function getRequestStatusMeta(status: string): RequestStatusMeta {
  return isRequestStatus(status)
    ? REQUEST_STATUS_META[status]
    : {
        label: status,
        tone: "neutral",
        icon: ClockIcon,
        description: "Unrecognised status.",
      };
}
