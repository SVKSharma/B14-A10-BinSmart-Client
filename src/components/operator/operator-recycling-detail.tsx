"use client";

import {
  useId,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowUpRightIcon,
  CheckIcon,
  ChevronLeftIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  InfoIcon,
  MapPinIcon,
  PackageCheckIcon,
  PencilIcon,
  RecycleIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  ScaleIcon,
  SearchXIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import {
  formatCount,
  formatDhakaDateTime,
  formatKgFromGrams,
} from "@/lib/format";
import type {
  OperatorRequestDetail,
  OperatorRequestItem,
} from "@/lib/operator-requests";
import {
  getPaymentStatusMeta,
  getRequestStatusMeta,
  getRequestTimelineMeta,
} from "@/lib/request-status";
import {
  OPERATOR_RECYCLING_NOTES_MAX,
  buildRecyclingItemPayload,
  createRecyclingItemFormValues,
  isRecyclingReadyToComplete,
  parseRecyclingKgToGrams,
  recyclingFieldError,
  type OperatorRecyclingCenter,
  type RecyclingItemFieldErrors,
  type RecyclingItemFormValues,
} from "@/lib/recycling";
import {
  useOperatorRecyclingCenters,
  useOperatorRecyclingDetail,
  useSaveOperatorItemRecycling,
} from "@/hooks/use-operator-recycling";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/dashboard/empty-state";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PaymentStatusBadge,
  RequestStatusBadge,
} from "@/components/customer/request-badges";
import { CompleteRequestDialog } from "@/components/operator/complete-request-dialog";

export function OperatorRecyclingDetailRoute() {
  const params = useParams<{ id: string }>();
  const raw = params?.id;
  const requestId = typeof raw === "string" ? raw : (raw?.[0] ?? "");
  return <OperatorRecyclingDetailView requestId={requestId} />;
}

const BACK_BUTTON_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-10",
);

const EMPTY_FIELD_ERRORS: RecyclingItemFieldErrors = {
  recyclableKg: null,
  nonRecyclableKg: null,
  recyclingCenterId: null,
  processingNotes: null,
};

function processingBadge(status: string) {
  return status === "PROCESSED" ? (
    <StatusBadge tone="success" icon={<RecycleIcon aria-hidden="true" />}>
      Processed
    </StatusBadge>
  ) : (
    <StatusBadge tone="warning" icon={<ClockIcon aria-hidden="true" />}>
      Pending
    </StatusBadge>
  );
}

function guidanceFor(request: OperatorRequestDetail): {
  text: string;
  tone: StatusTone;
  label: string;
} {
  const pending = request.items.filter(
    (item) => item.processingStatus !== "PROCESSED",
  ).length;
  if (request.status === "COMPLETED") {
    return {
      label: "Completed",
      tone: "success",
      text: `All ${formatCount(request.items.length)} waste categor${request.items.length === 1 ? "y has" : "ies have"} been processed. This request is completed and its recycling records are read-only.`,
    };
  }
  if (request.status !== "PAID") {
    return {
      label: "Not recyclable yet",
      tone: "neutral",
      text: "Recycling opens after the customer's payment is verified by the server.",
    };
  }
  if (pending === 0) {
    return {
      label: "Ready to complete",
      tone: "info",
      text: "Every waste category is processed. Review the records below, correct anything if needed, then use Mark completed to finish the request.",
    };
  }
  return {
    label: pending === request.items.length ? "Awaiting recycling" : "In progress",
    tone: "warning",
    text: `Record recyclable and non-recyclable weights for each category. Each pair must add up to the collected weight exactly, and any chosen centre must be active. ${formatCount(pending)} categor${pending === 1 ? "y is" : "ies are"} still pending.`,
  };
}

function sumActual(items: OperatorRequestItem[]): number {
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

function itemCenterName(item: OperatorRequestItem): string {
  return item.recyclingCenter
    ? `${item.recyclingCenter.name} — ${item.recyclingCenter.address}`
    : "No recycling centre selected";
}

export function OperatorRecyclingDetailView({
  requestId,
}: {
  requestId: string;
}) {
  const { user } = useAuth();
  const query = useOperatorRecyclingDetail(requestId.length > 0 ? requestId : null);
  const centersQuery = useOperatorRecyclingCenters();

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];
  const headerEyebrow = (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", accent.railMarker)}
      />
      {navConfig.workspaceLabel} · Recycling
    </span>
  );
  const backLink = (
    <Link
      href="/operator/recycling"
      data-slot="operator-recycling-detail-back"
      className={BACK_BUTTON_CLASS}
    >
      <ChevronLeftIcon aria-hidden="true" />
      Recycling desk
    </Link>
  );

  if (query.isPending && !query.data) {
    return (
      <div data-slot="operator-recycling-detail" className="space-y-6">
        <PageHeader
          eyebrow={headerEyebrow}
          title="Recycling record"
          description="Loading this request's recycling workspace…"
          actions={backLink}
        />
        <div
          role="status"
          aria-label="Loading recycling workspace"
          className="space-y-4"
        >
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
          <span className="sr-only">Loading recycling workspace…</span>
        </div>
      </div>
    );
  }

  if (!query.data) {
    const apiError = query.error instanceof ApiError ? query.error : null;
    const notFound = apiError?.status === 404;
    const notRecyclable = apiError?.status === 409;
    return (
      <div
        data-slot="operator-recycling-detail"
        data-state={notFound ? "not-found" : notRecyclable ? "not-recyclable" : "error"}
        className="space-y-6"
      >
        <PageHeader
          eyebrow={headerEyebrow}
          title={
            notFound
              ? "Request not available"
              : notRecyclable
                ? "Recycling not open"
                : "Recycling record"
          }
          description={
            notFound
              ? "This request doesn't exist, isn't assigned to you or was reassigned to another operator."
              : notRecyclable
                ? "Recycling can only be recorded after payment is verified."
                : "We couldn't load this request's recycling workspace."
          }
          actions={backLink}
        />
        {notFound ? (
          <EmptyState
            icon={<SearchXIcon aria-hidden="true" />}
            title="We couldn't find that request"
            description="Only requests assigned to your operator account can be opened for recycling. It may have been reassigned, or the link may be out of date."
            action={
              <Link
                href="/operator/recycling"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                <ChevronLeftIcon aria-hidden="true" />
                Back to recycling desk
              </Link>
            }
          />
        ) : notRecyclable ? (
          <EmptyState
            icon={<ClockIcon aria-hidden="true" />}
            title="This request can't be recycled yet"
            description={getApiErrorMessage(
              query.error,
              "Recycling opens after the customer's payment is verified by the server.",
            )}
            action={
              <>
                <Link
                  href={`/operator/requests/${encodeURIComponent(requestId)}`}
                  className={cn(buttonVariants({ size: "sm" }))}
                >
                  <ArrowUpRightIcon aria-hidden="true" />
                  Open assigned request
                </Link>
                <Link
                  href="/operator/recycling"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Recycling desk
                </Link>
              </>
            }
          />
        ) : (
          <EmptyState
            icon={
              <CircleAlertIcon
                aria-hidden="true"
                className="text-destructive"
              />
            }
            title="We couldn't load this recycling request"
            description={getApiErrorMessage(
              query.error,
              "Please check your connection and try again.",
            )}
            action={
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void query.refetch()}
                  loading={query.isFetching}
                >
                  {!query.isFetching ? (
                    <RotateCcwIcon aria-hidden="true" />
                  ) : null}
                  Try again
                </Button>
                <Link
                  href="/operator/recycling"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                  )}
                >
                  Recycling desk
                </Link>
              </>
            }
          />
        )}
      </div>
    );
  }

  const request = query.data;
  const items = request.items;
  const processedItems = items.filter(
    (item) => item.processingStatus === "PROCESSED",
  );
  const readOnly = request.status !== "PAID";
  const readyToComplete = isRecyclingReadyToComplete(request);
  const guidance = guidanceFor(request);
  const statusMeta = getRequestStatusMeta(request.status);
  const StatusIcon = statusMeta.icon;
  const paymentMeta = getPaymentStatusMeta(request.paymentStatus);
  const PaymentIcon = paymentMeta.icon;
  const totalActualGrams = sumActual(items);
  const totalRecyclableGrams = sumRecyclable(items);
  const totalNonRecyclableGrams = sumNonRecyclable(items);
  const progressPercent =
    items.length > 0
      ? Math.round((processedItems.length / items.length) * 100)
      : 0;
  const centers = centersQuery.data ?? [];
  const centersLoading = centersQuery.isPending && !centersQuery.data;
  const centersError = centersQuery.isError && !centersQuery.data;
  const timeline = request.timeline
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => {
      const diff = new Date(a.entry.at).getTime() - new Date(b.entry.at).getTime();
      return diff !== 0 ? diff : a.index - b.index;
    })
    .map(({ entry }) => entry);

  return (
    <div
      data-slot="operator-recycling-detail"
      data-request-id={request.id}
      data-request-number={request.requestNumber}
      data-request-status={request.status}
      className="space-y-6"
    >
      <PageHeader
        eyebrow={headerEyebrow}
        title={request.requestNumber}
        description={`${request.customer.name} · ${request.serviceArea.name}, ${request.serviceArea.city} · Paid ${request.paidAt ? formatDhakaDateTime(request.paidAt) : "—"} · ${formatCount(items.length)} waste categor${items.length === 1 ? "y" : "ies"}.`}
        actions={
          <>
            {backLink}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={() => void query.refetch()}
              loading={query.isFetching && !query.isPending}
              data-slot="operator-recycling-detail-refresh"
            >
              {!(query.isFetching && !query.isPending) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Link
              href={`/operator/requests/${request.id}`}
              data-slot="operator-recycling-detail-request-link"
              className={BACK_BUTTON_CLASS}
            >
              <ArrowUpRightIcon aria-hidden="true" />
              Request page
            </Link>
            {readyToComplete ? <CompleteRequestDialog request={request} /> : null}
          </>
        }
      />

      {query.isError ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh this recycling request. Showing the last
              loaded details.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void query.refetch()}
              loading={query.isFetching}
            >
              {!query.isFetching ? (
                <RotateCcwIcon aria-hidden="true" />
              ) : null}
              Try again
            </Button>
          </span>
        </FormAlert>
      ) : null}

      {request.status === "COMPLETED" ? (
        <FormAlert tone="success">
          <span className="flex items-start gap-2">
            <CircleCheckIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <span>
              This request was completed on{" "}
              <strong className="font-semibold text-foreground">
                {formatDhakaDateTime(request.completedAt)}
              </strong>
              . Recycling records are read-only and the customer has been
              notified.
            </span>
          </span>
        </FormAlert>
      ) : null}

      <Card size="sm" data-slot="operator-recycling-status-summary">
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <RequestStatusBadge status={request.status} />
              <PaymentStatusBadge status={request.paymentStatus} />
              <StatusBadge
                tone={guidance.tone}
                icon={
                  request.status === "COMPLETED" ? (
                    <CircleCheckIcon aria-hidden="true" />
                  ) : (
                    <RecycleIcon aria-hidden="true" />
                  )
                }
              >
                {guidance.label}
              </StatusBadge>
            </div>
            <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
              <InfoIcon
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0 text-primary"
              />
              <span className="max-w-xl">{guidance.text}</span>
            </p>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ScaleIcon
                  aria-hidden="true"
                  className="size-3.5 text-primary"
                />
                Collected weight
              </dt>
              <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                {formatKgFromGrams(totalActualGrams)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-muted-foreground">
                From saved collection (read-only here)
              </dd>
            </div>
            <div className="rounded-xl bg-primary/8 px-3.5 py-3 ring-1 ring-primary/15">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <RecycleIcon
                  aria-hidden="true"
                  className="size-3.5 text-primary"
                />
                Recyclable
              </dt>
              <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                {formatKgFromGrams(totalRecyclableGrams)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-muted-foreground">
                From processed categories
              </dd>
            </div>
            <div className="rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Trash2Icon
                  aria-hidden="true"
                  className="size-3.5 text-muted-foreground"
                />
                Non-recyclable
              </dt>
              <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                {formatKgFromGrams(totalNonRecyclableGrams)}
              </dd>
              <dd className="mt-0.5 text-[11px] text-muted-foreground">
                From processed categories
              </dd>
            </div>
            <div className="rounded-xl bg-muted/45 px-3.5 py-3 ring-1 ring-foreground/5">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <PackageCheckIcon
                  aria-hidden="true"
                  className="size-3.5 text-primary"
                />
                Categories processed
              </dt>
              <dd className="metric mt-1 font-display text-lg font-semibold text-foreground">
                {formatCount(processedItems.length)} / {formatCount(items.length)}
              </dd>
              <dd
                aria-hidden="true"
                className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-muted"
              >
                <span
                  className={cn(
                    "block h-full rounded-full",
                    request.status === "COMPLETED" ? "bg-primary" : "bg-clay",
                  )}
                  style={{ width: `${progressPercent}%` }}
                />
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <PaymentIcon aria-hidden="true" className="size-3.5 text-primary" />
              Payment:{" "}
              <span className="font-medium text-foreground">
                {paymentMeta.label}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <StatusIcon aria-hidden="true" className="size-3.5 text-primary" />
              Request:{" "}
              <span className="font-medium text-foreground">
                {statusMeta.label}
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPinIcon aria-hidden="true" className="size-3.5 text-primary" />
              <span className="break-words">
                {request.pickup.addressLine}, {request.serviceArea.name}
              </span>
            </span>
          </div>
        </CardContent>
      </Card>

      <section
        aria-labelledby="recycling-items-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="recycling-items-heading"
              className="font-display text-xl font-semibold tracking-[-0.02em] text-foreground"
            >
              Waste categories
            </h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {readOnly
                ? "Final recycling results saved for each category. These records are read-only because the request is completed."
                : "Actual collected weight is fixed from the collection record. Enter how much was recyclable and how much was non-recyclable so the two add up exactly to the collected weight."}
            </p>
          </div>
          {centersError ? (
            <div className="flex items-center gap-2 text-xs text-destructive">
              <CircleAlertIcon aria-hidden="true" className="size-3.5" />
              <span>Couldn&apos;t load recycling centres.</span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => void centersQuery.refetch()}
                loading={centersQuery.isFetching}
              >
                Retry
              </Button>
            </div>
          ) : null}
        </div>

        <ul className="space-y-3">
          {items.map((item) => {
            if (readOnly) {
              return <ReadOnlyRecyclingItem key={item.id} item={item} />;
            }
            const sourceKey = [
              item.id,
              item.processingStatus,
              item.recyclableGrams ?? "",
              item.nonRecyclableGrams ?? "",
              item.recyclingCenter?.name ?? "",
              item.processingNotes ?? "",
              centers.length,
            ].join(":");
            return (
              <EditableRecyclingItem
                key={sourceKey}
                requestId={request.id}
                requestNumber={request.requestNumber}
                item={item}
                centers={centers}
                centersLoading={centersLoading}
                centersError={centersError}
                centersFetching={centersQuery.isFetching}
                onRetryCenters={() => void centersQuery.refetch()}
              />
            );
          })}
        </ul>
      </section>

      <Card size="sm" data-slot="operator-recycling-timeline">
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
            <span className="metric rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {timeline.length} event{timeline.length === 1 ? "" : "s"}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <ol className="space-y-0">
            {timeline.map((entry, index) => {
              const meta = getRequestTimelineMeta(entry.type);
              const EntryIcon = meta.icon;
              const isLast = index === timeline.length - 1;
              return (
                <li
                  key={`${entry.type}-${entry.at}-${index}`}
                  className="flex gap-3"
                >
                  <div className="flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/25"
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
        </CardContent>
      </Card>
    </div>
  );
}

function ReadOnlyRecyclingItem({ item }: { item: OperatorRequestItem }) {
  return (
    <li
      data-slot="operator-recycling-item"
      data-item-id={item.id}
      data-processing-status={item.processingStatus}
      className="rounded-2xl border border-border/70 bg-card p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-base font-semibold break-words text-foreground">
            {item.category.name}
          </p>
          <p className="metric mt-0.5 text-xs text-muted-foreground">
            Collected weight {formatKgFromGrams(item.actualGrams)} (read-only)
          </p>
        </div>
        {processingBadge(item.processingStatus)}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
        <div className="rounded-xl bg-muted/45 px-3 py-2.5 ring-1 ring-foreground/5">
          <dt className="text-muted-foreground">Recyclable</dt>
          <dd className="metric mt-0.5 text-sm font-medium text-foreground">
            {formatKgFromGrams(item.recyclableGrams)}
          </dd>
        </div>
        <div className="rounded-xl bg-muted/45 px-3 py-2.5 ring-1 ring-foreground/5">
          <dt className="text-muted-foreground">Non-recyclable</dt>
          <dd className="metric mt-0.5 text-sm font-medium text-foreground">
            {formatKgFromGrams(item.nonRecyclableGrams)}
          </dd>
        </div>
        <div className="rounded-xl bg-muted/45 px-3 py-2.5 ring-1 ring-foreground/5">
          <dt className="text-muted-foreground">Processed</dt>
          <dd className="metric mt-0.5 text-foreground">
            {item.processedAt ? formatDhakaDateTime(item.processedAt) : "—"}
          </dd>
        </div>
        <div className="rounded-xl bg-muted/45 px-3 py-2.5 ring-1 ring-foreground/5 sm:col-span-1">
          <dt className="text-muted-foreground">Recycling centre</dt>
          <dd className="mt-0.5 break-words text-foreground">
            {item.recyclingCenter ? (
              <>
                <span className="block font-medium">
                  {item.recyclingCenter.name}
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  {item.recyclingCenter.address}
                </span>
              </>
            ) : (
              "No recycling centre selected"
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-3 rounded-xl border border-border/70 px-3.5 py-2.5">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          Processing notes
        </p>
        <p className="mt-1 text-sm leading-relaxed break-words text-foreground">
          {item.processingNotes ?? "—"}
        </p>
      </div>
    </li>
  );
}

function EditableRecyclingItem({
  requestId,
  requestNumber,
  item,
  centers,
  centersLoading,
  centersError,
  centersFetching,
  onRetryCenters,
}: {
  requestId: string;
  requestNumber: string;
  item: OperatorRequestItem;
  centers: OperatorRecyclingCenter[];
  centersLoading: boolean;
  centersError: boolean;
  centersFetching: boolean;
  onRetryCenters: () => void;
}) {
  const mutation = useSaveOperatorItemRecycling();
  const pending = mutation.isPending;
  const isCorrection = item.processingStatus === "PROCESSED";
  const [values, setValues] = useState<RecyclingItemFormValues>(() =>
    createRecyclingItemFormValues(item, centers),
  );
  const [errors, setErrors] = useState<RecyclingItemFieldErrors>(EMPTY_FIELD_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const prefix = useId();
  const recyclableId = `${prefix}-recyclable`;
  const nonRecyclableId = `${prefix}-non-recyclable`;
  const centerId = `${prefix}-center`;
  const notesId = `${prefix}-notes`;

  const actualGrams = item.actualGrams;
  const parsedRecyclable = parseRecyclingKgToGrams(values.recyclableKg);
  const parsedNonRecyclable = parseRecyclingKgToGrams(values.nonRecyclableKg);
  const enteredTotalGrams =
    parsedRecyclable !== null && parsedNonRecyclable !== null
      ? parsedRecyclable + parsedNonRecyclable
      : null;
  const balanceMatches =
    actualGrams !== null &&
    enteredTotalGrams !== null &&
    enteredTotalGrams === actualGrams;

  const centerItems: Record<string, string> = {
    none: "No recycling centre",
    ...Object.fromEntries(centers.map((center) => [center.id, center.name])),
  };
  const centersUnavailable = centersLoading || centersError;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const built = buildRecyclingItemPayload(item, values);
    if (!built.ok) {
      setErrors(built.errors);
      setFormError(null);
      return;
    }
    setErrors(EMPTY_FIELD_ERRORS);
    setFormError(null);
    try {
      const updated = await mutation.mutateAsync({
        requestId,
        itemId: item.id,
        payload: built.payload,
      });
      const allProcessed = updated.items.every(
        (entry) => entry.processingStatus === "PROCESSED",
      );
      const verb = isCorrection ? "Correction saved" : "Recycling saved";
      toast.success(
        allProcessed
          ? `${verb} for ${item.category.name}. Every category is processed — you can now mark ${requestNumber} completed.`
          : `${verb} for ${item.category.name}.`,
      );
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 422) {
        const nextErrors: RecyclingItemFieldErrors = {
          recyclableKg: recyclingFieldError(caught, "recyclableGrams"),
          nonRecyclableKg: recyclingFieldError(caught, "nonRecyclableGrams"),
          recyclingCenterId: recyclingFieldError(caught, "recyclingCenterId"),
          processingNotes: recyclingFieldError(caught, "processingNotes"),
        };
        if (Object.values(nextErrors).some(Boolean)) {
          setErrors(nextErrors);
          return;
        }
      }
      setFormError(
        getApiErrorMessage(
          caught,
          "We couldn't save recycling for this category. Please try again.",
        ),
      );
    }
  }

  function updateValue<K extends keyof RecyclingItemFormValues>(
    key: K,
    value: RecyclingItemFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key === "recyclingCenterId") {
      setErrors((current) => ({ ...current, recyclingCenterId: null }));
    }
  }

  return (
    <li
      data-slot="operator-recycling-item"
      data-item-id={item.id}
      data-processing-status={item.processingStatus}
      className="rounded-2xl border border-border/70 bg-card p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-base font-semibold break-words text-foreground">
            {item.category.name}
          </p>
          <p className="metric mt-0.5 text-xs text-muted-foreground">
            Collected weight{" "}
            <span className="font-medium text-foreground">
              {formatKgFromGrams(actualGrams)}
            </span>{" "}
            · fixed from the collection record
          </p>
        </div>
        {processingBadge(item.processingStatus)}
      </div>

      {isCorrection ? (
        <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-muted/45 px-3 py-2 text-xs leading-relaxed text-muted-foreground ring-1 ring-foreground/5">
          <PencilIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-primary"
          />
          <span>
            Saved{" "}
            {item.processedAt ? formatDhakaDateTime(item.processedAt) : ""} ·{" "}
            {formatKgFromGrams(item.recyclableGrams)} recyclable,{" "}
            {formatKgFromGrams(item.nonRecyclableGrams)} non-recyclable ·{" "}
            {itemCenterName(item)}. Saving below corrects this record.
          </span>
        </p>
      ) : null}

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={pending || undefined}
        className="mt-3.5 space-y-3.5"
      >
        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <Label
              htmlFor={recyclableId}
              className="text-sm font-medium leading-snug"
            >
              Recyclable weight
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <div className="mt-1 flex items-center gap-2">
              <Input
                id={recyclableId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.000"
                value={values.recyclableKg}
                onChange={(event) => {
                  updateValue("recyclableKg", event.target.value);
                  setErrors((current) => ({
                    ...current,
                    recyclableKg: null,
                  }));
                }}
                disabled={pending}
                aria-invalid={errors.recyclableKg ? true : undefined}
                aria-describedby={
                  errors.recyclableKg ? `${recyclableId}-error` : undefined
                }
                aria-required
                data-slot="recycling-recyclable-input"
              />
              <span className="text-sm text-muted-foreground">kg</span>
            </div>
            {errors.recyclableKg ? (
              <p
                id={`${recyclableId}-error`}
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <CircleAlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{errors.recyclableKg}</span>
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <Label
              htmlFor={nonRecyclableId}
              className="text-sm font-medium leading-snug"
            >
              Non-recyclable weight
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <div className="mt-1 flex items-center gap-2">
              <Input
                id={nonRecyclableId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="0.000"
                value={values.nonRecyclableKg}
                onChange={(event) => {
                  updateValue("nonRecyclableKg", event.target.value);
                  setErrors((current) => ({
                    ...current,
                    nonRecyclableKg: null,
                  }));
                }}
                disabled={pending}
                aria-invalid={errors.nonRecyclableKg ? true : undefined}
                aria-describedby={
                  errors.nonRecyclableKg
                    ? `${nonRecyclableId}-error`
                    : undefined
                }
                aria-required
                data-slot="recycling-non-recyclable-input"
              />
              <span className="text-sm text-muted-foreground">kg</span>
            </div>
            {errors.nonRecyclableKg ? (
              <p
                id={`${nonRecyclableId}-error`}
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <CircleAlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{errors.nonRecyclableKg}</span>
              </p>
            ) : null}
          </div>
        </div>

        <p
          data-slot="recycling-weight-balance"
          data-balance={balanceMatches ? "match" : enteredTotalGrams === null ? "empty" : "mismatch"}
          className={cn(
            "flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs leading-relaxed ring-1",
            balanceMatches
              ? "bg-primary/8 text-foreground ring-primary/20"
              : enteredTotalGrams !== null
                ? "bg-destructive/8 text-foreground ring-destructive/20"
                : "bg-muted/45 text-muted-foreground ring-foreground/5",
          )}
        >
          {balanceMatches ? (
            <CheckIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
          ) : (
            <ScaleIcon
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0 text-primary"
            />
          )}
          <span>
            {enteredTotalGrams === null ? (
              <>
                Enter kilograms with up to 3 decimals. Recyclable +
                non-recyclable must equal the collected weight (
                {formatKgFromGrams(actualGrams)}).
              </>
            ) : balanceMatches ? (
              <>
                Matches the collected weight (
                {formatKgFromGrams(actualGrams)}).
              </>
            ) : (
              <>
                Entered {formatKgFromGrams(enteredTotalGrams)} of{" "}
                {formatKgFromGrams(actualGrams)} collected — adjust the two
                weights so they add up exactly.
              </>
            )}
          </span>
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="min-w-0">
            <Label
              htmlFor={centerId}
              className="text-sm font-medium leading-snug"
            >
              Recycling centre{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </Label>
            <div className="mt-1">
              <Select
                value={values.recyclingCenterId || "none"}
                onValueChange={(value) => {
                  const raw = String(value ?? "none");
                  updateValue(
                    "recyclingCenterId",
                    raw === "none" ? "" : raw,
                  );
                }}
                items={centerItems}
                disabled={pending || centersUnavailable}
              >
                <SelectTrigger
                  id={centerId}
                  size="sm"
                  aria-label={`Recycling centre for ${item.category.name}`}
                  data-slot="recycling-center-select"
                  className="h-10 w-full"
                  aria-invalid={errors.recyclingCenterId ? true : undefined}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  {Object.entries(centerItems).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {centersLoading ? (
              <p className="mt-1 text-xs text-muted-foreground">
                Loading active recycling centres…
              </p>
            ) : centersError ? (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-destructive">
                <span>Couldn&apos;t load recycling centres.</span>
                <button
                  type="button"
                  onClick={onRetryCenters}
                  disabled={centersFetching}
                  className="rounded-sm font-medium underline underline-offset-4 outline-none hover:text-destructive/80 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  {centersFetching ? "Retrying…" : "Try again"}
                </button>
              </p>
            ) : (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Only active recycling centres can be selected. Leave as “No
                recycling centre” if none applies.
              </p>
            )}
            {errors.recyclingCenterId ? (
              <p
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-destructive"
              >
                <CircleAlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{errors.recyclingCenterId}</span>
              </p>
            ) : null}
          </div>

          <div className="min-w-0">
            <Label
              htmlFor={notesId}
              className="text-sm font-medium leading-snug"
            >
              Processing notes
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Textarea
              id={notesId}
              value={values.processingNotes}
              onChange={(event) => {
                updateValue("processingNotes", event.target.value);
                setErrors((current) => ({
                  ...current,
                  processingNotes: null,
                }));
              }}
              disabled={pending}
              maxLength={OPERATOR_RECYCLING_NOTES_MAX}
              placeholder="How the material was sorted or processed, e.g. bottles rinsed, caps removed and baled."
              aria-invalid={errors.processingNotes ? true : undefined}
              aria-describedby={
                errors.processingNotes ? `${notesId}-error` : undefined
              }
              aria-required
              data-slot="recycling-notes-input"
              className="mt-1 min-h-20"
            />
            <div className="mt-1 flex items-start justify-between gap-2">
              {errors.processingNotes ? (
                <p
                  id={`${notesId}-error`}
                  role="alert"
                  className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
                >
                  <CircleAlertIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{errors.processingNotes}</span>
                </p>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Required, up to {formatCount(OPERATOR_RECYCLING_NOTES_MAX)}{" "}
                  characters.
                </span>
              )}
              <span className="metric shrink-0 text-[11px] text-muted-foreground">
                {values.processingNotes.trim().length} /{" "}
                {OPERATOR_RECYCLING_NOTES_MAX}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {isCorrection
              ? "Saving updates this category's recycling record. You can keep correcting until the request is completed."
              : "Saving marks this category processed and adds it to the request timeline."}
          </p>
          <Button
            type="submit"
            size="sm"
            loading={pending}
            disabled={pending || actualGrams === null}
            data-slot="recycling-item-save"
          >
            {!pending ? (
              isCorrection ? (
                <PencilIcon aria-hidden="true" />
              ) : (
                <RecycleIcon aria-hidden="true" />
              )
            ) : null}
            {pending
              ? "Saving…"
              : isCorrection
                ? "Save correction"
                : "Save recycling"}
          </Button>
        </div>
      </form>
    </li>
  );
}
