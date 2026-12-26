"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowRightLeftIcon,
  CalendarDaysIcon,
  CircleAlertIcon,
  RefreshCwIcon,
  UserPlusIcon,
  UserRoundIcon,
  UsersIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  adminRequestAssignFormSchema,
  adminRequestFieldError,
  type AdminRequestDetail,
} from "@/lib/admin-requests";
import { formatCount, formatDhakaDate } from "@/lib/format";
import { pickupTimeSlotLabel } from "@/lib/customer-requests";
import { useAdminOperatorsList } from "@/hooks/use-admin-operators";
import { useApproveAdminRequest, useReassignAdminRequest } from "@/hooks/use-admin-requests";
import { FormAlert } from "@/components/auth/form-alert";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type AssignOperatorMode = "approve" | "reassign";

interface AssignOperatorDialogProps {
  request: AdminRequestDetail;
  mode: AssignOperatorMode;
}

/**
 * Approve-and-assign / reassign dialog. Only rendered for statuses where the
 * action is allowed (`REQUESTED` for approve; `APPROVED`/`SCHEDULED` for
 * reassign). Active operators are fetched fresh when the dialog opens; only
 * `{ operatorId }` is sent and the server owns the conditional transition.
 */
export function AssignOperatorDialog({
  request,
  mode,
}: AssignOperatorDialogProps) {
  const isApprove = mode === "approve";
  const approveMutation = useApproveAdminRequest();
  const reassignMutation = useReassignAdminRequest();
  const mutation = isApprove ? approveMutation : reassignMutation;
  const [open, setOpen] = useState(false);
  const pending = mutation.isPending;

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && pending) return;
        setOpen(nextOpen);
      }}
    >
      <Dialog.Trigger
        data-slot={isApprove ? "approve-request-trigger" : "reassign-request-trigger"}
        className={cn(
          buttonVariants({
            variant: isApprove ? "default" : "outline",
            size: "sm",
          }),
          "h-10",
        )}
      >
        {isApprove ? (
          <UserPlusIcon aria-hidden="true" />
        ) : (
          <ArrowRightLeftIcon aria-hidden="true" />
        )}
        {isApprove ? "Approve & assign" : "Reassign operator"}
      </Dialog.Trigger>
      {open ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="assign-operator-dialog"
            data-mode={mode}
            data-request-id={request.id}
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,680px)] w-[min(95vw,600px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <AssignOperatorForm
              request={request}
              mode={mode}
              pending={pending}
              onSubmit={(operatorId) =>
                mutation.mutateAsync({ id: request.id, operatorId })
              }
              onClose={() => setOpen(false)}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function AssignOperatorForm({
  request,
  mode,
  pending,
  onSubmit,
  onClose,
}: {
  request: AdminRequestDetail;
  mode: AssignOperatorMode;
  pending: boolean;
  onSubmit: (operatorId: string) => Promise<AdminRequestDetail>;
  onClose: () => void;
}) {
  const isApprove = mode === "approve";
  const [operatorId, setOperatorId] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const operatorsQuery = useAdminOperatorsList({
    page: 1,
    limit: 50,
    active: true,
    sortBy: "name",
    sortOrder: "asc",
  });

  const currentOperatorId = request.operator?.id ?? null;
  const allActive = operatorsQuery.data?.data ?? [];
  const available = allActive.filter(
    (operator) => operator.active && operator.id !== currentOperatorId,
  );
  const selected = available.find((operator) => operator.id === operatorId) ?? null;
  const labels = Object.fromEntries(
    available.map((operator) => [
      operator.id,
      `${operator.name} · ${operator.email}`,
    ]),
  );

  const selectId = `assign-operator-${request.id}`;
  const fieldErrorId = fieldError ? `${selectId}-error` : undefined;
  const hintId = `${selectId}-hint`;
  const loadingOperators = operatorsQuery.isPending && !operatorsQuery.data;
  const operatorsError = operatorsQuery.isError && !operatorsQuery.data;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setFormError(null);
    const parsed = adminRequestAssignFormSchema.safeParse({ operatorId });
    if (!parsed.success) {
      setFieldError(
        parsed.error.issues[0]?.message ?? "Select an active operator.",
      );
      return;
    }
    if (!available.some((operator) => operator.id === parsed.data.operatorId)) {
      setFieldError("Select an active operator from the list.");
      return;
    }
    setFieldError(null);
    try {
      await onSubmit(parsed.data.operatorId);
      toast.success(
        isApprove
          ? `Request ${request.requestNumber} approved and assigned to ${selected?.name ?? "the selected operator"}.`
          : `Request ${request.requestNumber} reassigned to ${selected?.name ?? "the selected operator"}.`,
      );
      onClose();
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 409) {
        // The request moved on (already approved, collected, cancelled, …).
        // The hook refreshes detail/list; close so the fresh status is seen.
        toast.error(
          getApiErrorMessage(
            caught,
            isApprove
              ? "This request can no longer be approved."
              : "This request can no longer be reassigned.",
          ),
        );
        onClose();
        return;
      }
      if (
        caught instanceof ApiError &&
        (caught.status === 404 || caught.code === "REQUEST_NOT_FOUND")
      ) {
        toast.error("This request no longer exists.");
        onClose();
        return;
      }
      if (caught instanceof ApiError && caught.status === 422) {
        const serverFieldError = adminRequestFieldError(caught, "operatorId");
        if (serverFieldError) {
          setFieldError(serverFieldError);
          void operatorsQuery.refetch();
          return;
        }
      }
      setFormError(
        getApiErrorMessage(
          caught,
          isApprove
            ? "We couldn't approve this request. Please try again."
            : "We couldn't reassign this request. Please try again.",
        ),
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={pending || undefined}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-6 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            {isApprove ? "Approve & assign" : "Reassign operator"}
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
            {isApprove
              ? `Approve ${request.requestNumber}?`
              : `Reassign ${request.requestNumber}?`}
          </Dialog.Title>
          <Dialog.Description className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
            {isApprove
              ? "Choose an active operator. Approving sets the request to Approved, assigns the operator and notifies both the customer and the operator. Pickup scheduling happens next in the operator workspace."
              : "Choose a different active operator. The request keeps its current status, the timeline records the change, and the customer, new operator and previous operator are notified."}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close assign operator dialog"
          disabled={pending}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "shrink-0 rounded-full",
          )}
        >
          <XIcon aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
        <div className="rounded-xl bg-muted/45 px-3.5 py-3 text-sm ring-1 ring-foreground/5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="metric font-semibold text-foreground">
              {request.requestNumber}
            </span>
            <span className="text-muted-foreground">·</span>
            <span className="font-medium text-foreground">
              {request.customer.name}
            </span>
          </div>
          <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-xs leading-relaxed text-muted-foreground">
            <CalendarDaysIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            {formatDhakaDate(request.pickup.preferredDate)} ·{" "}
            {pickupTimeSlotLabel(request.pickup.preferredTimeSlot)} ·{" "}
            {request.serviceArea.name}, {request.serviceArea.city}
          </p>
          {request.operator ? (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Currently assigned to{" "}
              <span className="font-medium text-foreground">
                {request.operator.name}
              </span>
              {request.operator.active ? "" : " (inactive account)"}.
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              No operator is assigned yet.
            </p>
          )}
        </div>

        {formError ? <FormAlert tone="error">{formError}</FormAlert> : null}

        {loadingOperators ? (
          <div
            role="status"
            aria-label="Loading active operators"
            className="space-y-2.5"
          >
            <Skeleton className="h-4 w-36 rounded-full" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <span className="sr-only">Loading active operators…</span>
          </div>
        ) : operatorsError ? (
          <FormAlert tone="error">
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span>
                {getApiErrorMessage(
                  operatorsQuery.error,
                  "We couldn't load active operators.",
                )}
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => void operatorsQuery.refetch()}
                loading={operatorsQuery.isFetching}
              >
                {!operatorsQuery.isFetching ? (
                  <RefreshCwIcon aria-hidden="true" />
                ) : null}
                Try again
              </Button>
            </span>
          </FormAlert>
        ) : available.length === 0 ? (
          <EmptyState
            size="sm"
            icon={<UsersIcon aria-hidden="true" />}
            title={
              isApprove
                ? "No active operators available"
                : "No other active operators available"
            }
            description={
              isApprove
                ? "Create an operator account or reactivate a deactivated operator before approving this request."
                : "Reassigning needs a second active operator account. Create or reactivate an operator first, or cancel this request before collection if it should not proceed."
            }
            action={
              <Link
                href="/admin/operators"
                className={cn(buttonVariants({ variant: "outline", size: "xs" }))}
              >
                Manage operators
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-2" data-slot="form-field">
              <Label htmlFor={selectId} className="leading-snug">
                Assign to an active operator
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Select
                value={operatorId || null}
                onValueChange={(next) => {
                  setOperatorId(typeof next === "string" ? next : "");
                  if (fieldError) setFieldError(null);
                  if (formError) setFormError(null);
                }}
                items={labels}
                disabled={pending}
              >
                <SelectTrigger
                  id={selectId}
                  className="h-11 w-full"
                  aria-invalid={fieldError ? true : undefined}
                  aria-describedby={[hintId, fieldErrorId]
                    .filter(Boolean)
                    .join(" ")}
                  aria-required
                  data-slot="assign-operator-select"
                >
                  <SelectValue placeholder="Choose an active operator…" />
                </SelectTrigger>
                <SelectContent align="start">
                  {available.map((operator) => (
                    <SelectItem key={operator.id} value={operator.id}>
                      {operator.name} · {operator.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p
                id={hintId}
                className="text-xs leading-relaxed text-muted-foreground"
              >
                {formatCount(available.length)} active operator
                {available.length === 1 ? "" : "s"} available
                {operatorsQuery.data &&
                operatorsQuery.data.meta.total > allActive.length
                  ? ` · showing the first ${allActive.length} of ${operatorsQuery.data.meta.total} active accounts`
                  : ""}
                . Deactivated, customer and admin accounts cannot be assigned.
              </p>
              {fieldError ? (
                <p
                  id={fieldErrorId}
                  role="alert"
                  className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
                >
                  <CircleAlertIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>{fieldError}</span>
                </p>
              ) : null}
            </div>

            {selected ? (
              <div
                data-slot="assign-operator-summary"
                className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent/40 px-3.5 py-3"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-card text-primary ring-1 ring-primary/15">
                  <UserRoundIcon aria-hidden="true" className="size-4" />
                </span>
                <div className="min-w-0 flex-1 text-xs leading-relaxed">
                  <p className="text-sm font-semibold break-words text-foreground">
                    {selected.name}
                  </p>
                  <p className="break-all text-muted-foreground">
                    {selected.email}
                    {selected.phone ? ` · ${selected.phone}` : ""}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Active account ·{" "}
                    {selected.activeAssignments > 0
                      ? `${formatCount(selected.activeAssignments)} active assignment${selected.activeAssignments === 1 ? "" : "s"}`
                      : "no active assignments"}
                  </p>
                </div>
              </div>
            ) : null}

            {operatorsQuery.isError && operatorsQuery.data ? (
              <FormAlert tone="info">
                We couldn&apos;t refresh the operator list. Showing the last
                loaded accounts.
              </FormAlert>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-border/70 bg-muted/30 px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
        <Dialog.Close
          disabled={pending}
          data-slot="assign-operator-cancel"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          {isApprove ? "Keep request" : "Keep current operator"}
        </Dialog.Close>
        <Button
          type="submit"
          size="sm"
          loading={pending}
          disabled={pending || loadingOperators || operatorsError || available.length === 0}
          data-slot="assign-operator-confirm"
        >
          {pending
            ? isApprove
              ? "Approving…"
              : "Reassigning…"
            : isApprove
              ? "Approve & assign"
              : "Reassign request"}
        </Button>
      </div>
    </form>
  );
}
