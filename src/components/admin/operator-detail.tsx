"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  BanIcon,
  ChevronLeftIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleOffIcon,
  ClipboardListIcon,
  ClockIcon,
  PackageCheckIcon,
  PencilIcon,
  RecycleIcon,
  RefreshCwIcon,
  RotateCcwIcon,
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
  formatDhakaDate,
  formatDhakaDateTime,
  formatKgFromGrams,
  formatTakaFromPoisha,
} from "@/lib/format";
import {
  operatorPhone,
  operatorPickupSlotLabel,
  type AdminOperatorAssignedRequest,
} from "@/lib/admin-operators";
import { getRequestStatusMeta } from "@/lib/request-status";
import {
  useAdminOperator,
  useDeleteAdminOperator,
  useSetAdminOperatorActive,
} from "@/hooks/use-admin-operators";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/dashboard/data-table";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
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
import { StatusBadge } from "@/components/ui/status-badge";
import {
  OperatorPasswordBadge,
  OperatorStatusBadge,
  PaymentStatusBadge,
} from "@/components/admin/operator-badges";
import { OperatorAvatar } from "@/components/admin/operator-avatar";
import { OperatorFormDialog } from "@/components/admin/operator-form-dialog";

interface AdminOperatorDetailViewProps {
  operatorId: string;
}

/**
 * Route wrapper for `/admin/operators/[id]`. Reads the dynamic segment on
 * the client so the page shell keeps static metadata without awaiting
 * `params` during prerender.
 */
export function AdminOperatorDetailRoute() {
  const params = useParams<{ id: string }>();
  const raw = params?.id;
  const operatorId = typeof raw === "string" ? raw : (raw?.[0] ?? "");
  return <AdminOperatorDetailView operatorId={operatorId} />;
}

const BACK_BUTTON_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "h-10",
);

/** Statuses after collection, where a collected weight is meaningful. */
const COLLECTED_STATUSES = new Set([
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
]);

function RequestStatusBadge({ status }: { status: string }) {
  const meta = getRequestStatusMeta(status);
  const Icon = meta.icon;
  return (
    <StatusBadge tone={meta.tone} icon={<Icon aria-hidden="true" />}>
      {meta.label}
    </StatusBadge>
  );
}

function requestFee(request: AdminOperatorAssignedRequest): string {
  return formatTakaFromPoisha(request.finalFeePoisha ?? request.estimatedFeePoisha);
}

function requestFeeNote(request: AdminOperatorAssignedRequest): string {
  return request.finalFeePoisha !== null && request.finalFeePoisha !== undefined
    ? "Final fee"
    : "Estimated fee";
}

function requestCollectedLabel(request: AdminOperatorAssignedRequest): string {
  if (!COLLECTED_STATUSES.has(request.status)) return "—";
  return formatKgFromGrams(request.collectedGrams);
}

/**
 * Admin operator detail page at `/admin/operators/[id]`. Fetches the live
 * operator by id (fresh stats + up to 50 recent assigned requests), exposes
 * edit, activate/deactivate and guarded delete. Deactivate is confirmed and
 * surfaces `409 OPERATOR_ACTIVE_ASSIGNMENTS` without hiding it; delete is
 * disabled while any request references the operator.
 */
export function AdminOperatorDetailView({
  operatorId,
}: AdminOperatorDetailViewProps) {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const detailQuery = useAdminOperator(operatorId);
  const setActiveMutation = useSetAdminOperatorActive();
  const deleteMutation = useDeleteAdminOperator();
  const [formOpen, setFormOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];
  const operator = detailQuery.data;

  const headerEyebrow = (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn("size-2 rounded-full", accent.railMarker)}
      />
      {navConfig.workspaceLabel} · Operators
    </span>
  );

  if (detailQuery.isPending) {
    return (
      <div data-slot="admin-operator-detail" className="space-y-6">
        <PageHeader
          eyebrow={headerEyebrow}
          title="Operator account"
          description="Loading this operator's profile, assignment totals and recent requests…"
          actions={
            <Link href="/admin/operators" className={BACK_BUTTON_CLASS}>
              <ChevronLeftIcon aria-hidden="true" />
              All operators
            </Link>
          }
        />
        <div
          role="status"
          aria-label="Loading operator details"
          className="space-y-4"
        >
          <Skeleton className="h-44 w-full rounded-2xl" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
          <span className="sr-only">Loading operator details…</span>
        </div>
      </div>
    );
  }

  if (detailQuery.isError || !operator) {
    const notFound =
      detailQuery.error instanceof ApiError && detailQuery.error.status === 404;
    return (
      <div data-slot="admin-operator-detail" className="space-y-6">
        <PageHeader
          eyebrow={headerEyebrow}
          title={notFound ? "Operator not found" : "Operator account"}
          description={
            notFound
              ? "This operator account doesn't exist or was deleted."
              : "We couldn't load this operator's account details."
          }
          actions={
            <Link href="/admin/operators" className={BACK_BUTTON_CLASS}>
              <ChevronLeftIcon aria-hidden="true" />
              All operators
            </Link>
          }
        />
        {notFound ? (
          <EmptyState
            icon={<SearchXIcon aria-hidden="true" />}
            title="That operator account could not be found"
            description="It may have been deleted after the list loaded, or the link may be out of date. Return to the operator list to pick a current account."
            action={
              <Link
                href="/admin/operators"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <ChevronLeftIcon aria-hidden="true" />
                Back to operators
              </Link>
            }
          />
        ) : (
          <FormAlert tone="error">
            <span className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {getApiErrorMessage(
                  detailQuery.error,
                  "We couldn't load this operator. Please try again.",
                )}
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => void detailQuery.refetch()}
                loading={detailQuery.isFetching}
              >
                {!detailQuery.isFetching ? (
                  <RotateCcwIcon aria-hidden="true" />
                ) : null}
                Try again
              </Button>
            </span>
          </FormAlert>
        )}
      </div>
    );
  }

  const assignedTotal = operator.stats.totalAssigned;
  const inUse = assignedTotal > 0;
  const deleteHintId = `operator-delete-hint-${operator.id}`;
  const requests = operator.recentAssignedRequests;

  async function handleSetActive(active: boolean) {
    if (!operator) return;
    setActionError(null);
    try {
      const updated = await setActiveMutation.mutateAsync({
        id: operator.id,
        active,
      });
      toast.success(
        active
          ? `${updated.name} can sign in again. Previous sessions stay revoked until they sign in fresh.`
          : `${updated.name} was deactivated and all sessions were revoked.`,
      );
    } catch (caught) {
      setActionError(
        getApiErrorMessage(
          caught,
          `We couldn't ${active ? "activate" : "deactivate"} this operator. Please try again.`,
        ),
      );
      if (
        caught instanceof ApiError &&
        (caught.code === "OPERATOR_ACTIVE_ASSIGNMENTS" ||
          caught.code === "OPERATOR_NOT_FOUND")
      ) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.adminOperators.all(),
        });
      }
      throw caught;
    }
  }

  async function handleDelete() {
    if (!operator) return;
    try {
      await deleteMutation.mutateAsync(operator.id);
      toast.success(`${operator.name} was deleted.`);
      router.push("/admin/operators");
    } catch (caught) {
      setActionError(
        getApiErrorMessage(
          caught,
          "We couldn't delete this operator. Please try again.",
        ),
      );
      if (
        caught instanceof ApiError &&
        (caught.code === "OPERATOR_IN_USE" ||
          caught.code === "OPERATOR_NOT_FOUND")
      ) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.adminOperators.all(),
        });
      }
      throw caught;
    }
  }

  const requestColumns: DataTableColumn<AdminOperatorAssignedRequest>[] = [
    {
      id: "request",
      header: "Request",
      cell: (request) => (
        <span className="min-w-0">
          <span className="metric block text-sm font-semibold text-foreground">
            {request.requestNumber}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {formatCount(request.itemCount)} item
            {request.itemCount === 1 ? "" : "s"} ·{" "}
            {formatCount(request.totalEstimatedGrams)} g estimated
          </span>
        </span>
      ),
    },
    {
      id: "customer",
      header: "Customer",
      cell: (request) => (
        <span className="block max-w-40 truncate text-sm text-foreground/90">
          {request.customerName || "—"}
        </span>
      ),
    },
    {
      id: "pickup",
      header: "Pickup",
      cell: (request) => (
        <span className="block text-xs leading-relaxed text-muted-foreground">
          <span className="metric block text-foreground">
            {formatDhakaDate(request.preferredDate)}
          </span>
          <span className="block">
            {operatorPickupSlotLabel(request.preferredTimeSlot)}
          </span>
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (request) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
        </span>
      ),
    },
    {
      id: "fee",
      header: "Fee",
      headerClassName: "text-right",
      className: "text-right",
      cell: (request) => (
        <span className="metric inline-flex flex-col items-end gap-0.5 text-xs">
          <span className="text-sm font-medium text-foreground">
            {requestFee(request)}
          </span>
          <span className="text-muted-foreground">{requestFeeNote(request)}</span>
        </span>
      ),
    },
    {
      id: "collected",
      header: "Collected",
      headerClassName: "text-right",
      className: "text-right",
      cell: (request) => (
        <span className="metric text-xs text-foreground/85">
          {requestCollectedLabel(request)}
        </span>
      ),
    },
    {
      id: "assignedAt",
      header: "Assigned",
      cell: (request) => (
        <time
          dateTime={request.assignedAt ?? undefined}
          className="metric text-xs whitespace-nowrap text-muted-foreground"
        >
          {formatDhakaDate(request.assignedAt)}
        </time>
      ),
    },
  ];

  function renderMobileRequestRow(request: AdminOperatorAssignedRequest) {
    return (
      <div
        data-request-card={request.id}
        className="space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="metric text-sm font-semibold text-foreground">
              {request.requestNumber}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {request.customerName || "—"} · {formatCount(request.itemCount)} item
              {request.itemCount === 1 ? "" : "s"}
            </p>
          </div>
          <span className="metric shrink-0 text-right text-sm font-medium text-foreground">
            {requestFee(request)}
            <span className="block text-[10px] font-normal text-muted-foreground uppercase">
              {requestFeeNote(request)}
            </span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <RequestStatusBadge status={request.status} />
          <PaymentStatusBadge status={request.paymentStatus} />
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Pickup</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.preferredDate)}
            </dd>
            <dd className="mt-0.5 text-[11px] text-muted-foreground">
              {operatorPickupSlotLabel(request.preferredTimeSlot)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Collected</dt>
            <dd className="metric mt-0.5 text-foreground">
              {requestCollectedLabel(request)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Assigned</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(request.assignedAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Estimated weight</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatCount(request.totalEstimatedGrams)} g
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <div
      data-slot="admin-operator-detail"
      data-operator-id={operator.id}
      className="space-y-6"
    >
      <PageHeader
        eyebrow={headerEyebrow}
        title={operator.name}
        description={`Operator account for ${operator.email}. Keep contact details and the profile photo current, review live assignment totals, or deactivate the account to cut off sign-in without losing request history.`}
        actions={
          <>
            <Link
              href="/admin/operators"
              data-slot="operator-back"
              className={BACK_BUTTON_CLASS}
            >
              <ChevronLeftIcon aria-hidden="true" />
              All operators
            </Link>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10"
              onClick={() => setFormOpen(true)}
              data-slot="operator-detail-edit"
            >
              <PencilIcon aria-hidden="true" />
              Edit operator
            </Button>
            {operator.active ? (
              <ConfirmDialog
                triggerLabel={
                  <>
                    <BanIcon aria-hidden="true" />
                    Deactivate
                  </>
                }
                triggerVariant="outline"
                triggerSize="sm"
                triggerClassName="h-10"
                title={`Deactivate ${operator.name}?`}
                description={
                  <span className="flex items-start gap-2">
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      {operator.name} will be signed out everywhere and blocked
                      from signing in. Deactivation is refused while any
                      assigned request is approved, scheduled, collected,
                      awaiting payment or paid
                      {operator.activeAssignments > 0
                        ? ` — currently ${formatCount(operator.activeAssignments)} active assignment${operator.activeAssignments === 1 ? "" : "s"}.`
                        : "."}{" "}
                      Existing request records stay untouched, and you can
                      activate the account again later.
                    </span>
                  </span>
                }
                confirmLabel="Deactivate operator"
                pendingLabel="Deactivating…"
                cancelLabel="Keep active"
                onConfirm={async () => {
                  setActionError(null);
                  try {
                    await handleSetActive(false);
                  } catch (caught) {
                    throw new Error(
                      getApiErrorMessage(
                        caught,
                        "We couldn't deactivate this operator. Please try again.",
                      ),
                    );
                  }
                }}
              />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10"
                loading={setActiveMutation.isPending}
                disabled={setActiveMutation.isPending}
                onClick={() => {
                  void handleSetActive(true).catch(() => undefined);
                }}
                data-slot="operator-detail-activate"
              >
                {!setActiveMutation.isPending ? (
                  <RotateCcwIcon aria-hidden="true" />
                ) : null}
                Activate
              </Button>
            )}
          </>
        }
      />

      <Card data-slot="operator-profile-card">
        <CardContent className="grid gap-5 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:p-6">
          <div className="flex flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <OperatorAvatar
              name={operator.name}
              image={operator.image}
              className="size-20"
              sizes="80px"
              alt={`${operator.name} profile photo`}
              textClassName="text-2xl"
            />
            <div className="flex flex-wrap justify-center gap-1.5 sm:justify-start">
              <OperatorStatusBadge active={operator.active} />
              <OperatorPasswordBadge
                mustChangePassword={operator.mustChangePassword}
              />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground">
                {operator.name}
              </h2>
              <span className="metric text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {operator.active ? "Operator · active" : "Operator · inactive"}
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {operator.active
                ? "Can sign in with their email and password and be assigned new collection requests."
                : "Sign-in is blocked and existing sessions are revoked. Request history is kept and the account can be activated again."}
            </p>

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Sign-in email</dt>
                <dd className="mt-0.5 truncate">
                  <a
                    href={`mailto:${operator.email}`}
                    className="rounded-sm text-foreground underline decoration-border underline-offset-4 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {operator.email}
                  </a>
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Mobile number</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {operatorPhone(operator)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Account created</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(operator.createdAt)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Last updated</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(operator.updatedAt)}
                </dd>
              </div>
              {operator.disabledAt ? (
                <div className="min-w-0 sm:col-span-2">
                  <dt className="text-xs text-muted-foreground">Deactivated</dt>
                  <dd className="metric mt-0.5 flex flex-wrap items-center gap-2 text-foreground">
                    <span>{formatDhakaDateTime(operator.disabledAt)}</span>
                    {operator.activeAssignments > 0 ? (
                      <span className="text-xs text-muted-foreground">
                        · {formatCount(operator.activeAssignments)} active
                        assignment
                        {operator.activeAssignments === 1 ? "" : "s"} remain in
                        history
                      </span>
                    ) : null}
                  </dd>
                </div>
              ) : null}
            </dl>

            {actionError ? (
              <FormAlert tone="error" className="mt-4">
                {actionError}
              </FormAlert>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <section
        aria-labelledby="operator-workload-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              id="operator-workload-heading"
              className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground"
            >
              Assignment overview
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live totals across every collection request ever assigned to this
              operator.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => void detailQuery.refetch()}
            loading={detailQuery.isFetching}
            data-slot="operator-detail-refresh"
          >
            {!detailQuery.isFetching ? (
              <RefreshCwIcon aria-hidden="true" />
            ) : null}
            Refresh stats
          </Button>
        </div>

        <div
          data-slot="operator-detail-stats"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Total assigned"
            value={formatCount(operator.stats.totalAssigned)}
            hint="Every request that ever carried this operator."
            icon={<ClipboardListIcon aria-hidden="true" />}
            tone="sky"
          />
          <StatCard
            label="Active assignments"
            value={formatCount(operator.stats.activeAssignments)}
            hint="Approved through paid. Any of these blocks deactivation."
            icon={<ClockIcon aria-hidden="true" />}
            tone="clay"
          />
          <StatCard
            label="Completed"
            value={formatCount(operator.stats.completedRequests)}
            hint="Requests closed as completed after payment and recycling."
            icon={<CircleCheckIcon aria-hidden="true" />}
            tone="primary"
          />
          <StatCard
            label="Collected requests"
            value={formatCount(operator.stats.collectedRequests)}
            hint="Requests with a recorded collection time."
            icon={<PackageCheckIcon aria-hidden="true" />}
            tone="signal"
          />
        </div>

        <div
          data-slot="operator-detail-tonnage"
          className="grid gap-4 md:grid-cols-3"
        >
          <StatCard
            label="Collected weight"
            value={formatKgFromGrams(operator.stats.collectedGrams)}
            hint="Sum of verified actual weights across collected items."
            icon={<ClipboardListIcon aria-hidden="true" />}
            tone="clay"
          />
          <StatCard
            label="Recyclable weight"
            value={formatKgFromGrams(operator.stats.recyclableGrams)}
            hint="Actual recyclable weight recorded during recycling."
            icon={<RecycleIcon aria-hidden="true" />}
            tone="primary"
          />
          <StatCard
            label="Non-recyclable weight"
            value={formatKgFromGrams(operator.stats.nonRecyclableGrams)}
            hint="Actual residual weight recorded during recycling."
            icon={<Trash2Icon aria-hidden="true" />}
            tone="neutral"
          />
        </div>
      </section>

      <section
        aria-labelledby="operator-requests-heading"
        className="space-y-3"
      >
        <div>
          <h2
            id="operator-requests-heading"
            className="font-display text-xl font-semibold tracking-[-0.025em] text-foreground"
          >
            Recent assigned requests
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Newest assignment first. Customers see their own live request
            pages; this history is read-only.
          </p>
        </div>

        <DataTable
          columns={requestColumns}
          rows={requests}
          rowKey={(request) => request.id}
          caption={`Most recent collection requests assigned to ${operator.name}`}
          renderMobileRow={renderMobileRequestRow}
          empty={
            <EmptyState
              size="sm"
              icon={<ClipboardListIcon aria-hidden="true" />}
              title="No requests assigned yet"
              description="When an admin assigns an approved request to this operator, it will appear here with its pickup window, status and fee."
            />
          }
        />

        {requests.length > 0 ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            {operator.hasMoreAssignedRequests
              ? `Showing the ${formatCount(requests.length)} most recent assignments of ${formatCount(operator.stats.totalAssigned)}. Older requests are not loaded on this page.`
              : `Showing all ${formatCount(requests.length)} assigned request${requests.length === 1 ? "" : "s"}.`}
          </p>
        ) : null}
      </section>

      <Card data-slot="operator-delete-card" className="ring-destructive/25">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-lg font-semibold tracking-[-0.02em]">
            <Trash2Icon
              aria-hidden="true"
              className="size-4 text-destructive"
            />
            Delete this operator account
          </CardTitle>
          <CardDescription>
            Permanently removes the sign-in, revokes all sessions and releases
            the email address. Deletion is only possible while the operator has
            never been assigned a request — deactivate instead when any request
            history must stay intact.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p
            id={deleteHintId}
            className="flex max-w-xl items-start gap-2 text-sm leading-relaxed text-muted-foreground"
          >
            {inUse ? (
              <>
                <CircleAlertIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                />
                <span>
                  This operator is linked to{" "}
                  <span className="metric font-medium text-foreground">
                    {formatCount(assignedTotal)}
                  </span>{" "}
                  assigned request{assignedTotal === 1 ? "" : "s"}, including
                  completed or cancelled history, so the account cannot be
                  deleted.{" "}
                  {operator.active
                    ? "Deactivate the operator instead to block sign-in."
                    : "It is already deactivated; request history stays intact."}
                </span>
              </>
            ) : (
              <>
                <CircleOffIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                />
                <span>
                  No request has ever been assigned to this operator, so the
                  account can be safely deleted. The email becomes available
                  for a new account afterward.
                </span>
              </>
            )}
          </p>

          {inUse ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled
              aria-describedby={deleteHintId}
              data-slot="operator-delete-blocked"
              className="shrink-0"
            >
              <Trash2Icon aria-hidden="true" />
              Delete operator
            </Button>
          ) : (
            <ConfirmDialog
              triggerLabel={
                <>
                  <Trash2Icon aria-hidden="true" />
                  Delete operator
                </>
              }
              triggerVariant="destructive"
              triggerSize="sm"
              triggerClassName="shrink-0"
              title={`Delete ${operator.name}?`}
              description={
                <span className="flex items-start gap-2">
                  <CircleAlertIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>
                    {operator.name}&apos;s sign-in, sessions and profile photo
                    will be removed permanently, and {operator.email} can be
                    used for a new account. This cannot be undone from the
                    admin panel.
                  </span>
                </span>
              }
              confirmLabel="Delete operator"
              pendingLabel="Deleting…"
              cancelLabel="Keep operator"
              onConfirm={handleDelete}
            />
          )}
        </CardContent>
      </Card>

      <OperatorFormDialog
        open={formOpen}
        mode="edit"
        operator={operator}
        onClose={() => setFormOpen(false)}
      />
    </div>
  );
}
