import {
  BanIcon,
  CalendarDaysIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDollarSignIcon,
  ClipboardListIcon,
  ClockIcon,
  PackageCheckIcon,
  PencilIcon,
  RecycleIcon,
  TruckIcon,
  UserRoundIcon,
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

export interface PaymentStatusMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

/** Payment status badge metadata; unknown values stay neutral. */
export const PAYMENT_STATUS_META: Record<string, PaymentStatusMeta> = {
  UNPAID: {
    label: "Unpaid",
    tone: "neutral",
    icon: CircleDollarSignIcon,
  },
  PENDING: {
    label: "Pending",
    tone: "warning",
    icon: ClockIcon,
  },
  PAID: {
    label: "Paid",
    tone: "success",
    icon: CircleCheckIcon,
  },
  FAILED: {
    label: "Failed",
    tone: "danger",
    icon: CircleAlertIcon,
  },
};

export function getPaymentStatusMeta(status: string): PaymentStatusMeta {
  return (
    PAYMENT_STATUS_META[status] ?? {
      label: status,
      tone: "neutral",
      icon: CircleDollarSignIcon,
    }
  );
}

export interface RequestTimelineMeta {
  label: string;
  tone: StatusTone;
  icon: LucideIcon;
}

/**
 * Timeline event metadata for the customer-safe `timeline[].type` values.
 * Later workflow sections append more events; unknown types fall back to a
 * neutral label instead of guessing.
 */
export const REQUEST_TIMELINE_META: Record<string, RequestTimelineMeta> = {
  CREATED: {
    label: "Request submitted",
    tone: "info",
    icon: ClipboardListIcon,
  },
  APPROVED: {
    label: "Request approved",
    tone: "success",
    icon: CircleCheckIcon,
  },
  REJECTED: {
    label: "Request rejected",
    tone: "danger",
    icon: BanIcon,
  },
  CANCELLED: {
    label: "Request cancelled",
    tone: "neutral",
    icon: BanIcon,
  },
  ASSIGNED: {
    label: "Operator assigned",
    tone: "info",
    icon: UserRoundIcon,
  },
  REASSIGNED: {
    label: "Operator reassigned",
    tone: "info",
    icon: UserRoundIcon,
  },
  SCHEDULED: {
    label: "Pickup scheduled",
    tone: "warning",
    icon: CalendarDaysIcon,
  },
  RESCHEDULED: {
    label: "Pickup rescheduled",
    tone: "warning",
    icon: CalendarDaysIcon,
  },
  COLLECTED: {
    label: "Waste collected",
    tone: "signal",
    icon: PackageCheckIcon,
  },
  COLLECTION_UPDATED: {
    label: "Collection corrected",
    tone: "warning",
    icon: PencilIcon,
  },
  FEE_CONFIRMED: {
    label: "Final fee confirmed",
    tone: "info",
    icon: CircleDollarSignIcon,
  },
  PAYMENT_COMPLETED: {
    label: "Payment completed",
    tone: "success",
    icon: CircleDollarSignIcon,
  },
  RECYCLING_COMPLETED: {
    label: "Recycling recorded",
    tone: "success",
    icon: RecycleIcon,
  },
  COMPLETED: {
    label: "Request completed",
    tone: "success",
    icon: CircleCheckIcon,
  },
};

function humanizeTimelineType(type: string): string {
  const text = type.replace(/[_-]+/g, " ").trim();
  if (!text) return "Update";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function getRequestTimelineMeta(type: string): RequestTimelineMeta {
  return (
    REQUEST_TIMELINE_META[type] ?? {
      label: humanizeTimelineType(type),
      tone: "neutral",
      icon: ClockIcon,
    }
  );
}

const REQUEST_ACTOR_ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  operator: "Operator",
  admin: "Admin",
};

export function requestActorRoleLabel(role: string | null | undefined): string | null {
  if (!role) return null;
  return REQUEST_ACTOR_ROLE_LABELS[role] ?? role;
}
