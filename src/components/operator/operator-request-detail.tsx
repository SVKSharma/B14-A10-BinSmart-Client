"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  BanIcon,
  CalendarCheckIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  HomeIcon,
  InfoIcon,
  MailIcon,
  MapPinIcon,
  PackageCheckIcon,
  PhoneIcon,
  RecycleIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  ShieldCheckIcon,
  Trash2Icon,
  UserRoundIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDate,
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  isOperatorRequestCollectable,
  isOperatorRequestCollectionCorrectable,
  isOperatorRequestFeeConfirmable,
  isOperatorRequestReschedulable,
  isOperatorRequestSchedulable,
  operatorCollectedDateLabel,
  operatorScheduleLabel,
  pickupTimeSlotWindow,
  type OperatorRequestDetail,
  type OperatorRequestItem,
} from "@/lib/operator-requests";
import {
  getPaymentStatusMeta,
  getRequestStatusMeta,
  getRequestTimelineMeta,
  requestActorRoleLabel,
} from "@/lib/request-status";
import { pickupTimeSlotLabel } from "@/lib/customer-requests";
import { useOperatorRequest } from "@/hooks/use-operator-requests";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/data-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/customer/request-badges";
import { SchedulePickupDialog } from "@/components/operator/schedule-pickup-dialog";
import { RecordCollectionDialog } from "@/components/operator/record-collection-dialog";
import { ConfirmFinalFeeDialog } from "@/components/operator/confirm-final-fee-dialog";

interface OperatorRequestDetailViewProps {
  requestId: string;
}

/**
 * Route wrapper for `/operator/requests/[id]`. Reads the dynamic segment on
 * the client so the page shell keeps static metadata without awaiting
 * `params` during prerender.
 */
export function OperatorRequestDetailRoute() {
  const params = useParams<{ id: string }>();
  const raw = params?.id;
  const requestId = typeof raw === "string" ? raw : (raw?.[0] ?? "");
  return <OperatorRequestDetailView requestId={requestId} />;
}

const BACK_BUTTON_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-10",
);

const TONE_DOT_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-muted text-foreground ring-border",
  success: "bg-primary/10 text-primary ring-primary/25",
  warning: "bg-clay/15 text-foreground ring-clay/40",
  danger: "bg-destructive/10 text-destructive ring-destructive/25",
  info: "bg-sky/30 text-foreground ring-sky/50",
  signal: "bg-signal text-signal-foreground ring-transparent",
};

function processingBadge(status: string): ReactNode {
  return status === "PROCESSED" ? (
    <StatusBadge tone="success" icon={<RecycleIcon aria-hidden="true" />}>
      Processed
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" icon={<ClockIcon aria-hidden="true" />}>
      Pending
    </StatusBadge>
  );
}

function paymentHint(request: OperatorRequestDetail): string {
  switch (request.paymentStatus) {
    case "UNPAID":
      return "No payment is due yet. The final fee is confirmed after collection is verified.";
    case "PENDING":
      return "A payment is being processed. The customer is notified once it is confirmed.";
    case "PAID":
      return request.paidAt
        ? `Payment confirmed on ${formatDhakaDateTime(request.paidAt)}.`
        : "Payment confirmed by the server.";
    case "FAILED":
      return "The last payment attempt failed. No payment was taken for that attempt.";
    default:
      return "Payment status is updated by the server.";
  }
}

function totalEstimatedGrams(items: OperatorRequestItem[]): number {
  return items.reduce((total, item) => total + item.estimatedGrams, 0);
}

function totalActualGrams(items: OperatorRequestItem[]): number | null {
  const withActual = items.filter((item) => item.actualGrams !== null);
  if (withActual.length === 0) return null;
  return items.reduce((total, item) => total + (item.actualGrams ?? 0), 0);
}

function sumRecyclable(items: OperatorRequestItem[]): number {
  return items.reduce((total, item) => total + (item.recyclableGrams ?? 0), 0);
}

function sumNonRecyclable(items: OperatorRequestItem[]): number {
  return items.reduce(
    (total, item) => total + (item.nonRecyclableGrams ?? 0),
    0,
  );
}

function DetailMetaRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <span aria-hidden="true" className="mt-0.5 text-primary [&_svg]:size-4">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm leading-relaxed break-words text-foreground">
          {children}
        </dd>
      </div>
    </div>
  );
}

function DetailLoading({ header }: { header: ReactNode }) {
  return (
    <div data-slot="operator-request-detail" className="space-y-6">
      {header}
      <div role="status" aria-label="Loading request details" className="space-y-4">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:items-start">
          <div className="min-w-0 space-y-4 xl:col-start-2 xl:row-start-1">
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-52 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
          <div className="min-w-0 space-y-4 xl:col-start-1 xl:row-start-1">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
        <span className="sr-only">Loading request details…</span>
      </div>
    </div>
  );
}

/**
 * Operator assigned-request detail at `/operator/requests/[id]`.
 *
 * Fetches one request assigned to the signed-in operator (foreign, unknown and
 * malformed ids all return 404) and renders its customer contact, pickup
 * details, confirmed schedule, waste categories & weights, fee summary,
 * collection/recycling records and timeline. Workflow actions are state-gated:
 * confirm/reschedule for `APPROVED`/`SCHEDULED`, record collection for
 * `SCHEDULED`, edit collection and confirm final fee for `COLLECTED`.
 */
export function OperatorRequestDetailView({
  requestId,
}: OperatorRequestDetailViewProps) {
  const { user } = useAuth();
  const detailQuery = useOperatorRequest(requestId.length > 0 ? requestId : null);

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];
  const request = detailQuery.data;

  const headerEyebrow = (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", accent.railMarker)}
      />
      {navConfig.workspaceLabel} · Assigned requests
    </span>
  );

  const backLink = (
    <Link
      href="/operator/requests"
      data-slot="operator-request-detail-back"
      className={BACK_BUTTON_CLASS}
    >
      <ChevronLeftIcon aria-hidden="true" />
      Assigned requests
    </Link>
  );

  if (requestId.length === 0) {
    return <RequestNotFound headerEyebrow={headerEyebrow} backLink={backLink} />;
  }

  if (detailQuery.isPending && !request) {
    return (
      <DetailLoading
        header={
          <PageHeader
            eyebrow={headerEyebrow}
            title="Request details"
            description="Loading this assigned request's customer, pickup details, schedule, items and timeline…"
            actions={backLink}
          />
        }
      />
    );
  }

  if (!request) {
    const notFound =
      detailQuery.error instanceof ApiError && detailQuery.error.status === 404;
    if (notFound) {
      return <RequestNotFound headerEyebrow={headerEyebrow} backLink={backLink} />;
    }
    return (
      <div data-slot="operator-request-detail" className="space-y-6">
        <PageHeader
          eyebrow={headerEyebrow}
          title="Request details"
          description="We couldn't load this assigned pickup request."
          actions={backLink}
        />
        <EmptyState
          icon={
            <CircleAlertIcon
              aria-hidden="true"
              className="text-destructive"
            />
          }
          title="We couldn't load this request"
          description={getApiErrorMessage(
            detailQuery.error,
            "Please check your connection and try again.",
          )}
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => void detailQuery.refetch()}
              loading={detailQuery.isFetching}
            >
              {!detailQuery.isFetching ? (
                <RotateCcwIcon aria-hidden="true" />
              ) : null}
              Try again
            </Button>
          }
        />
      </div>
    );
  }

  const statusMeta = getRequestStatusMeta(request.status);
  const StatusIcon = statusMeta.icon;
  const paymentMeta = getPaymentStatusMeta(request.paymentStatus);
  const PaymentIcon = paymentMeta.icon;
  const schedulable = isOperatorRequestSchedulable(request.status);
  const reschedulable = isOperatorRequestReschedulable(request.status);
  const collectable = isOperatorRequestCollectable(request.status);
  const correctable = isOperatorRequestCollectionCorrectable(request.status);
  const feeConfirmable = isOperatorRequestFeeConfirmable(request.status);
  const feeConfirmed =
    request.status === "AWAITING_PAYMENT" ||
    request.status === "PAID" ||
    request.status === "COMPLETED";
  const items = request.items;
  const estimatedTotalGrams = totalEstimatedGrams(items);
  const actualTotalGrams = totalActualGrams(items);
  const processedItems = items.filter(
    (item) => item.processingStatus === "PROCESSED",
  );
  const hasRecyclingData =
    processedItems.length > 0 ||
    items.some(
      (item) =>
        item.recyclableGrams !== null ||
        item.nonRecyclableGrams !== null ||
        item.recyclingCenter !== null ||
        item.processingNotes !== null ||
        item.processedAt !== null,
    );
  const recycledItems = items.filter(
    (item) =>
      item.processingStatus === "PROCESSED" ||
      item.recyclableGrams !== null ||
      item.nonRecyclableGrams !== null ||
      item.recyclingCenter !== null ||
      item.processingNotes !== null,
  );
  const recyclableTotal = sumRecyclable(items);
  const nonRecyclableTotal = sumNonRecyclable(items);
  const hasCollectionData =
    request.collection !== null ||
    items.some((item) => item.actualGrams !== null);
  const finalFeeDiffers =
    request.finalFeePoisha !== null &&
    request.finalFeePoisha !== request.estimatedFeePoisha;
  const timeline = request.timeline
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const diff = new Date(a.entry.at).getTime() - new Date(b.entry.at).getTime();
      return diff !== 0 ? diff : a.index - b.index;
    })
    .map(({ entry }) => entry);

  const guidance =
    request.status === "APPROVED"
      ? "Assigned to you and waiting for a confirmed pickup schedule. Use Confirm schedule to choose a date and time slot; the request moves to Scheduled and the customer is notified."
      : request.status === "SCHEDULED"
        ? `Pickup confirmed for ${operatorScheduleLabel(request.schedule)} (${pickupTimeSlotWindow(request.schedule?.timeSlot)}). You can reschedule until collection starts, then use Record collection to enter the actual collected weights.`
        : request.status === "COLLECTED"
          ? "Collection is recorded and the final fee is calculated from the actual weights. Correct any weight or date with Edit collection; when the weights are right, use Confirm final fee to request payment."
          : request.status === "AWAITING_PAYMENT"
            ? "The final fee is confirmed and the customer has been notified to pay. Actual weights and the final fee are now locked."
            : request.status === "PAID"
              ? "Payment is confirmed by the server. Recycling processing for the collected items follows next."
              : request.status === "COMPLETED"
                ? "This request is completed and closed."
                : request.status === "REQUESTED"
                  ? "This request has not been approved and assigned by admin yet."
                  : request.status === "CANCELLED"
                    ? "This request was cancelled and is closed."
                    : "This request is no longer active for collection actions.";

  const itemColumns: DataTableColumn<OperatorRequestItem>[] = [
    {
      id: "category",
      header: "Waste category",
      cell: (item) => (
        <div className="flex min-w-0 items-start gap-3">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
            <Image
              src={item.wasteImage?.url ?? item.category.image.url}
              alt={
                item.wasteImage
                  ? `Waste photo for ${item.category.name}`
                  : ""
              }
              fill
              unoptimized
              sizes="48px"
              className="object-cover"
            />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium break-words text-foreground">
              {item.category.name}
            </span>
            {item.description ? (
              <span className="mt-0.5 block max-w-md text-xs leading-relaxed break-words text-muted-foreground">
                {item.description}
              </span>
            ) : null}
            {item.wasteImage ? (
              <span className="mt-0.5 block text-[11px] text-muted-foreground">
                Waste photo attached by customer
              </span>
            ) : null}
          </span>
        </div>
      ),
    },
    {
      id: "estimated",
      header: "Estimated",
      headerClassName: "text-right",
      className: "text-right",
      cell: (item) => (
        <span className="metric text-sm whitespace-nowrap text-foreground">
          {formatKgFromGrams(item.estimatedGrams)}
        </span>
      ),
    },
    {
      id: "actual",
      header: "Collected",
      headerClassName: "text-right",
      className: "text-right",
      cell: (item) => (
        <span
          className={cn(
            "metric text-sm whitespace-nowrap",
            item.actualGrams === null
              ? "text-muted-foreground"
              : "font-medium text-foreground",
          )}
        >
          {item.actualGrams === null
            ? "Pending"
            : formatKgFromGrams(item.actualGrams)}
        </span>
      ),
    },
    {
      id: "unitPrice",
      header: "Unit price",
      headerClassName: "text-right",
      className: "text-right",
      cell: (item) => (
        <span className="metric text-xs whitespace-nowrap text-muted-foreground">
          {formatTakaFromPoisha(item.unitPricePoishaPerKg)}
          <span className="block text-[11px]">per kg</span>
        </span>
      ),
    },
    {
      id: "lineFee",
      header: "Line fee",
      headerClassName: "text-right",
      className: "text-right",
      cell: (item) => (
        <span className="metric block text-sm font-medium whitespace-nowrap text-foreground">
          {formatTakaFromPoisha(
            item.actualLineFeePoisha ?? item.estimatedLineFeePoisha,
          )}
          <span className="block text-[11px] font-normal text-muted-foreground">
            {item.actualLineFeePoisha !== null
              ? `Est. ${formatTakaFromPoisha(item.estimatedLineFeePoisha)}`
              : "Estimate"}
          </span>
        </span>
      ),
    },
    {
      id: "processing",
      header: "Processing",
      cell: (item) => processingBadge(item.processingStatus),
    },
  ];

  function renderMobileItemRow(item: OperatorRequestItem) {
    return (
      <div data-operator-request-item-card={item.id} className="space-y-3">
        <div className="flex items-start gap-3">
          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-border">
            <Image
              src={item.wasteImage?.url ?? item.category.image.url}
              alt={
                item.wasteImage
                  ? `Waste photo for ${item.category.name}`
                  : ""
              }
              fill
              unoptimized
              sizes="56px"
              className="object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold break-words text-foreground">
              {item.category.name}
            </p>
            {item.description ? (
              <p className="mt-0.5 text-xs leading-relaxed break-words text-muted-foreground">
                {item.description}
              </p>
            ) : null}
            <div className="mt-1.5">{processingBadge(item.processingStatus)}</div>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Estimated weight</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatKgFromGrams(item.estimatedGrams)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Collected weight</dt>
            <dd className="metric mt-0.5 text-foreground">
              {item.actualGrams === null
                ? "Pending"
                : formatKgFromGrams(item.actualGrams)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Unit price</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatTakaFromPoisha(item.unitPricePoishaPerKg)} / kg
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Estimated fee</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatTakaFromPoisha(item.estimatedLineFeePoisha)}
            </dd>
          </div>
          {item.actualLineFeePoisha !== null ? (
            <div>
              <dt className="text-muted-foreground">Actual line fee</dt>
              <dd className="metric mt-0.5 font-medium text-foreground">
                {formatTakaFromPoisha(item.actualLineFeePoisha)}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    );
  }

  return (
    <div
      data-slot="operator-request-detail"
      data-request-id={request.id}
      data-request-number={request.requestNumber}
      data-request-status={request.status}
      className="space-y-6"
    >
      <PageHeader
        eyebrow={headerEyebrow}
        title={request.requestNumber}
        description={`Assigned ${formatDhakaDateTime(request.assignedAt ?? request.createdAt)} · ${request.customer.name} · ${request.serviceArea.name}, ${request.serviceArea.city} · ${formatCount(items.length)} waste categor${items.length === 1 ? "y" : "ies"}.`}
        actions={
          <>
            {backLink}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={() => void detailQuery.refetch()}
              loading={detailQuery.isFetching && !detailQuery.isPending}
              data-slot="operator-request-detail-refresh"
            >
              {!(detailQuery.isFetching && !detailQuery.isPending) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            {schedulable ? <SchedulePickupDialog request={request} /> : null}
            {collectable ? <RecordCollectionDialog request={request} /> : null}
            {feeConfirmable ? (
              <ConfirmFinalFeeDialog request={request} />
            ) : null}
            {request.status === "PAID" ||
            request.status === "COMPLETED" ? (
              <Link
                href={`/operator/recycling/${request.id}`}
                data-slot="operator-request-recycling-link"
                className={cn(
                  buttonVariants({
                    variant: request.status === "COMPLETED" ? "outline" : "default",
                    size: "sm",
                  }),
                  "h-10",
                )}
              >
                <RecycleIcon aria-hidden="true" />
                {request.status === "COMPLETED"
                  ? "Recycling record"
                  : "Record recycling"}
              </Link>
            ) : null}
          </>
        }
      />

      {detailQuery.isError && request ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh this request. Showing the last loaded
              details.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void detailQuery.refetch()}
              loading={detailQuery.isFetching}
            >
              Try again
            </Button>
          </span>
        </FormAlert>
      ) : null}

      <Card size="sm" data-slot="operator-request-status-summary">
        <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <RequestStatusBadge status={request.status} />
            <PaymentStatusBadge status={request.paymentStatus} />
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-muted px-2.5 text-xs font-medium text-foreground ring-1 ring-border ring-inset">
              <StatusIcon aria-hidden="true" className="size-3.5 text-primary" />
              {statusMeta.description}
            </span>
          </div>
          <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <InfoIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
            <span>{guidance}</span>
          </p>
        </CardContent>
      </Card>

      {request.cancellation ? (
        <Card size="sm" data-slot="operator-request-cancellation">
          <CardContent className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground ring-1 ring-border">
              <BanIcon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold text-foreground">
                Request cancelled
              </h2>
              <p className="mt-1 text-sm leading-relaxed break-words text-muted-foreground">
                {request.cancellation.reason ?? "No reason was provided."}
              </p>
              <p className="metric mt-1.5 text-xs text-muted-foreground">
                Cancelled by{" "}
                {(
                  requestActorRoleLabel(request.cancellation.byRole) ??
                  request.cancellation.byRole
                ).toLowerCase()}{" "}
                · {formatDhakaDateTime(request.cancellation.at)}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:items-start">
        {/* Summary column: rendered first on mobile, right column on xl. */}
        <div className="min-w-0 space-y-4 xl:col-start-2 xl:row-start-1">
          <Card size="sm" data-slot="operator-request-customer">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Customer
              </CardTitle>
              <CardDescription>
                Contact snapshot captured when the request was submitted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <DetailMetaRow
                  icon={<UserRoundIcon aria-hidden="true" />}
                  label="Customer name"
                >
                  <span className="font-medium">{request.customer.name}</span>
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<MailIcon aria-hidden="true" />}
                  label="Email"
                >
                  <a
                    href={`mailto:${request.customer.email}`}
                    className="break-all rounded-sm underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {request.customer.email}
                  </a>
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<PhoneIcon aria-hidden="true" />}
                  label="Phone"
                >
                  <a
                    href={`tel:${request.customer.phone}`}
                    className="metric rounded-sm underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {request.customer.phone}
                  </a>
                </DetailMetaRow>
              </dl>
            </CardContent>
          </Card>

          <Card size="sm" data-slot="operator-request-schedule">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Confirmed pickup schedule
              </CardTitle>
              <CardDescription>
                The slot the customer has been notified about. Saving a new slot
                here updates the schedule and notifies the customer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {request.schedule ? (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                      >
                        <CalendarCheckIcon className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                          Scheduled pickup
                        </p>
                        <p
                          data-slot="operator-request-schedule-date"
                          className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em] text-foreground"
                        >
                          {formatDhakaDate(request.schedule.pickupDate)}
                        </p>
                        <p className="mt-0.5 text-sm font-medium text-foreground">
                          {pickupTimeSlotLabel(request.schedule.timeSlot)}
                        </p>
                        <p className="metric mt-0.5 text-xs text-muted-foreground">
                          {pickupTimeSlotWindow(request.schedule.timeSlot)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <dl className="grid gap-2 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-muted/45 px-3 py-2.5">
                      <dt className="text-muted-foreground">
                        First confirmed
                      </dt>
                      <dd className="metric mt-0.5 text-foreground">
                        {formatDhakaDateTime(request.schedule.scheduledAt)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3 py-2.5">
                      <dt className="text-muted-foreground">Last updated</dt>
                      <dd className="metric mt-0.5 text-foreground">
                        {formatDhakaDateTime(request.schedule.updatedAt)}
                      </dd>
                    </div>
                  </dl>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {reschedulable
                      ? "Use Reschedule pickup in the header to change the date or time slot. Both the timeline and the customer notification update on save."
                      : "Scheduling is no longer available from this status, so the confirmed slot is shown read-only."}
                  </p>
                </div>
              ) : (
                <EmptyState
                  size="sm"
                  icon={<CalendarDaysIcon aria-hidden="true" />}
                  title="Pickup not scheduled yet"
                  description={
                    schedulable
                      ? "Use Confirm schedule in the header to choose a pickup date and time slot. Saving moves this request to Scheduled and notifies the customer."
                      : "This request can no longer be scheduled from its current status."
                  }
                />
              )}
            </CardContent>
          </Card>

          <Card size="sm" data-slot="operator-request-fee-summary">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Fee summary
              </CardTitle>
              <CardDescription>
                Server-calculated from the unit prices saved at submission.
                Recording collection recalculates the final fee from actual
                weights; scheduling never changes fees or payment status.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-2xl border border-primary/20 bg-accent/50 px-4 py-3.5">
                <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Estimated collection fee
                </p>
                <p
                  data-slot="operator-request-estimated-fee"
                  className="mt-0.5 font-display text-3xl font-semibold tracking-[-0.03em] tabular-nums text-foreground"
                >
                  {formatTakaFromPoisha(request.estimatedFeePoisha)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Based on the customer&apos;s estimated weight and saved unit
                  prices.
                </p>
              </div>

              <div
                data-slot="operator-request-final-fee"
                className="rounded-2xl bg-muted/45 px-4 py-3.5 ring-1 ring-foreground/5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="metric text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Final collection fee
                  </p>
                  {request.finalFeePoisha === null ? (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <ClockIcon aria-hidden="true" className="size-3.5" />
                      Awaiting collection
                    </span>
                  ) : feeConfirmed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                      <CircleCheckIcon aria-hidden="true" className="size-3.5" />
                      Confirmed final fee
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <ClockIcon aria-hidden="true" className="size-3.5" />
                      Recorded — awaiting confirmation
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-display text-xl font-semibold tracking-[-0.02em] tabular-nums text-foreground">
                  {request.finalFeePoisha === null
                    ? "—"
                    : formatTakaFromPoisha(request.finalFeePoisha)}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {request.finalFeePoisha === null
                    ? "Calculated after the actual collected weight is recorded for each item."
                    : feeConfirmed
                      ? finalFeeDiffers
                        ? "Confirmed from the actual collected weight, so it differs from the initial estimate."
                        : "Confirmed from the actual collected weight; it matches the initial estimate."
                      : "Recorded from the actual collected weights. Review the collection, then use Confirm final fee to request payment."}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-0.5 text-primary [&_svg]:size-4"
                >
                  <PaymentIcon />
                </span>
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    Payment status
                    <PaymentStatusBadge status={request.paymentStatus} />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {paymentHint(request)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card size="sm" data-slot="operator-request-pickup-details">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Pickup details
              </CardTitle>
              <CardDescription>
                The customer&apos;s preferred area, address and window, plus any
                instructions for the pickup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <DetailMetaRow
                  icon={<MapPinIcon aria-hidden="true" />}
                  label="Service area"
                >
                  <span className="font-medium">
                    {request.serviceArea.name} · {request.serviceArea.city}
                  </span>
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<HomeIcon aria-hidden="true" />}
                  label="Pickup address"
                >
                  <span className="font-medium">{request.pickup.addressLine}</span>
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<CalendarDaysIcon aria-hidden="true" />}
                  label="Preferred pickup date & time"
                >
                  <span className="block font-medium">
                    {formatDhakaDate(request.pickup.preferredDate)}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)}
                  </span>
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<InfoIcon aria-hidden="true" />}
                  label="Instructions for the operator"
                >
                  {request.pickup.instructions ? (
                    <span className="text-muted-foreground">
                      {request.pickup.instructions}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      No extra instructions.
                    </span>
                  )}
                </DetailMetaRow>
                <DetailMetaRow
                  icon={<ClockIcon aria-hidden="true" />}
                  label="Submitted / last updated"
                >
                  <span className="metric block text-xs text-muted-foreground">
                    {formatDhakaDateTime(request.createdAt)}
                    {request.updatedAt !== request.createdAt
                      ? ` · Updated ${formatDhakaDateTime(request.updatedAt)}`
                      : ""}
                  </span>
                </DetailMetaRow>
              </dl>
            </CardContent>
          </Card>
        </div>

        {/* Main column: items, collection and recycling. */}
        <div className="min-w-0 space-y-4 xl:col-start-1 xl:row-start-1">
          <Card size="sm" data-slot="operator-request-items">
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <CardTitle className="font-display text-lg font-semibold">
                    Waste categories &amp; weights
                  </CardTitle>
                  <CardDescription>
                    {formatCount(items.length)} categor
                    {items.length === 1 ? "y" : "ies"} ·{" "}
                    {formatKgFromGrams(estimatedTotalGrams)} estimated
                    {actualTotalGrams !== null
                      ? ` · ${formatKgFromGrams(actualTotalGrams)} collected`
                      : " · actual weight pending"}
                  </CardDescription>
                </div>
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Est. fee{" "}
                  <span className="metric font-semibold text-foreground">
                    {formatTakaFromPoisha(request.estimatedFeePoisha)}
                  </span>
                </span>
              </div>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={itemColumns}
                rows={items}
                rowKey={(item) => item.id}
                caption={`Waste categories included in request ${request.requestNumber}`}
                renderMobileRow={renderMobileItemRow}
                className="p-0 ring-0"
              />
            </CardContent>
          </Card>

          <Card size="sm" data-slot="operator-request-collection">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Collection details
              </CardTitle>
              <CardDescription>
                Actual collected weights, proof and notes recorded for this
                pickup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hasCollectionData ? (
                <div className="space-y-4">
                  <dl className="grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3">
                      <dt className="text-xs text-muted-foreground">
                        Collection status
                      </dt>
                      <dd className="mt-1 flex flex-wrap items-center gap-2">
                        <RequestStatusBadge status={request.status} />
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3">
                      <dt className="text-xs text-muted-foreground">
                        Collected date
                      </dt>
                      <dd className="metric mt-1 font-medium text-foreground">
                        {operatorCollectedDateLabel(
                          request.collection?.collectedAt ?? null,
                        )}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3">
                      <dt className="text-xs text-muted-foreground">
                        Total collected weight
                      </dt>
                      <dd className="metric mt-1 font-medium text-foreground">
                        {actualTotalGrams !== null
                          ? formatKgFromGrams(actualTotalGrams)
                          : "Pending"}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3">
                      <dt className="text-xs text-muted-foreground">
                        Collection notes
                      </dt>
                      <dd className="mt-1 leading-relaxed break-words text-foreground">
                        {request.collection?.notes ?? "No collection notes."}
                      </dd>
                    </div>
                  </dl>
                  {request.collection?.proofImage ? (
                    <figure className="space-y-2">
                      <figcaption className="text-xs font-medium text-muted-foreground">
                        Proof of collection
                      </figcaption>
                      <a
                        href={request.collection.proofImage.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open collection proof photo in a new tab"
                        className="relative block aspect-video w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:max-w-md"
                      >
                        <Image
                          src={request.collection.proofImage.url}
                          alt={`Proof of collection for request ${request.requestNumber}`}
                          fill
                          unoptimized
                          sizes="(max-width: 640px) 90vw, 420px"
                          className="object-cover"
                        />
                      </a>
                    </figure>
                  ) : null}
                  {correctable ? (
                    <p className="flex items-start gap-1.5 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                      <InfoIcon
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      <span>
                        Weights and date can still be corrected until the final
                        fee is confirmed. Use Edit collection to change them; the
                        server recalculates the final fee on every save.
                      </span>
                    </p>
                  ) : null}
                </div>
              ) : (
                <EmptyState
                  size="sm"
                  icon={<PackageCheckIcon aria-hidden="true" />}
                  title="Collection not recorded yet"
                  description={
                    request.status === "SCHEDULED"
                      ? "Use Record collection in the header to enter the actual collected weight for each waste category, the collection date, notes and optional proof photo."
                      : "Actual weights, collection notes and proof of collection will appear here once the pickup has been collected and recorded."
                  }
                />
              )}
            </CardContent>
          </Card>

          <Card size="sm" data-slot="operator-request-recycling">
            <CardHeader>
              <CardTitle className="font-display text-lg font-semibold">
                Recycling summary
              </CardTitle>
              <CardDescription>
                How the collected waste was sorted and where it was sent for
                processing.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hasRecyclingData ? (
                <div className="space-y-4">
                  <dl className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-primary/8 px-3.5 py-3 ring-1 ring-primary/15">
                      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <RecycleIcon
                          aria-hidden="true"
                          className="size-3.5 text-primary"
                        />
                        Recyclable
                      </dt>
                      <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                        {formatKgFromGrams(recyclableTotal)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5">
                      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Trash2Icon
                          aria-hidden="true"
                          className="size-3.5"
                        />
                        Non-recyclable
                      </dt>
                      <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                        {formatKgFromGrams(nonRecyclableTotal)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5">
                      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CircleCheckIcon
                          aria-hidden="true"
                          className="size-3.5 text-primary"
                        />
                        Items processed
                      </dt>
                      <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                        {formatCount(processedItems.length)} /{" "}
                        {formatCount(items.length)}
                      </dd>
                    </div>
                  </dl>

                  {recycledItems.length > 0 ? (
                    <ul className="space-y-2.5">
                      {recycledItems.map((item) => (
                        <li
                          key={item.id}
                          data-slot="operator-recycling-item"
                          className="rounded-xl border border-border/70 p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <p className="text-sm font-medium break-words text-foreground">
                              {item.category.name}
                            </p>
                            {processingBadge(item.processingStatus)}
                          </div>
                          <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                            <div>
                              <dt className="text-muted-foreground">
                                Collected
                              </dt>
                              <dd className="metric mt-0.5 text-foreground">
                                {item.actualGrams === null
                                  ? "Pending"
                                  : formatKgFromGrams(item.actualGrams)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted-foreground">
                                Recyclable
                              </dt>
                              <dd className="metric mt-0.5 text-foreground">
                                {item.recyclableGrams === null
                                  ? "Pending"
                                  : formatKgFromGrams(item.recyclableGrams)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted-foreground">
                                Non-recyclable
                              </dt>
                              <dd className="metric mt-0.5 text-foreground">
                                {item.nonRecyclableGrams === null
                                  ? "Pending"
                                  : formatKgFromGrams(item.nonRecyclableGrams)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-muted-foreground">
                                Processed
                              </dt>
                              <dd className="metric mt-0.5 text-foreground">
                                {item.processedAt
                                  ? formatDhakaDate(item.processedAt)
                                  : "Pending"}
                              </dd>
                            </div>
                          </dl>
                          <div className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground">
                            <p>
                              <span className="font-medium text-foreground">
                                Recycling centre:
                              </span>{" "}
                              {item.recyclingCenter
                                ? `${item.recyclingCenter.name} — ${item.recyclingCenter.address}`
                                : "Not recorded yet."}
                            </p>
                            {item.processingNotes ? (
                              <p className="break-words">
                                <span className="font-medium text-foreground">
                                  Processing notes:
                                </span>{" "}
                                {item.processingNotes}
                              </p>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {processedItems.length < items.length ? (
                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                      <InfoIcon
                        aria-hidden="true"
                        className="mt-0.5 size-3.5 shrink-0 text-primary"
                      />
                      {formatCount(items.length - processedItems.length)} item
                      {items.length - processedItems.length === 1
                        ? " is"
                        : "s are"}{" "}
                      still pending recycling. The summary updates as each item
                      is processed.
                    </p>
                  ) : null}
                </div>
              ) : (
                <EmptyState
                  size="sm"
                  icon={<RecycleIcon aria-hidden="true" />}
                  title="Recycling not recorded yet"
                  description="Recyclable and non-recyclable weights, the recycling centre and processing notes will appear here after collected items are processed."
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card size="sm" data-slot="operator-request-timeline">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <CardTitle className="font-display text-lg font-semibold">
                Request timeline
              </CardTitle>
              <CardDescription>
                Every step on this request in Dhaka time, oldest first.
              </CardDescription>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {formatCount(timeline.length)} event
              {timeline.length === 1 ? "" : "s"}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {timeline.length > 0 ? (
            <ol className="space-y-0">
              {timeline.map((entry, index) => {
                const meta = getRequestTimelineMeta(entry.type);
                const EntryIcon = meta.icon;
                const isLast = index === timeline.length - 1;
                const roleLabel = requestActorRoleLabel(entry.byRole);
                return (
                  <li
                    key={`${entry.type}-${entry.at}-${index}`}
                    data-slot="operator-timeline-entry"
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
                      {roleLabel ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          By {roleLabel.toLowerCase()}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              No timeline events recorded yet.
            </p>
          )}
        </CardContent>
      </Card>

      <p className="flex items-start justify-center gap-1.5 px-2 text-center text-xs leading-relaxed text-muted-foreground">
        <ShieldCheckIcon
          aria-hidden="true"
          className="mt-0.5 size-3.5 shrink-0 text-primary"
        />
        Operator view: only requests assigned to you can be opened here. Every
        schedule and collection change is recorded on the timeline, fees are
        calculated by the server, and customer notifications are sent after the
        server commits the change.
      </p>
    </div>
  );
}

function RequestNotFound({
  headerEyebrow,
  backLink,
}: {
  headerEyebrow: ReactNode;
  backLink: ReactNode;
}) {
  return (
    <div
      data-slot="operator-request-detail"
      data-state="not-found"
      className="space-y-6"
    >
      <PageHeader
        eyebrow={headerEyebrow}
        title="Request not found"
        description="This pickup request doesn't exist, is no longer assigned to you, or the link is out of date."
        actions={backLink}
      />
      <EmptyState
        icon={<SearchXIcon aria-hidden="true" />}
        title="We couldn't find that request"
        description="The request may have been reassigned to another operator, removed from your list, or the link may be out of date. Head back to your assigned requests to find it."
        action={
          <Link
            href="/operator/requests"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <ChevronLeftIcon aria-hidden="true" />
            Back to assigned requests
          </Link>
        }
      />
    </div>
  );
}
