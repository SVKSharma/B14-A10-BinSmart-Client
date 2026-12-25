"use client";

import { useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  BanIcon,
  CircleAlertIcon,
  Link2Icon,
  MapPinIcon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  locationPlace,
  type AdminLocation,
  type LocationKindConfig,
} from "@/lib/admin-locations";
import { formatDhakaDateTime } from "@/lib/format";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  LocationStatusBadge,
  LocationUsageBadge,
} from "@/components/admin/location-badges";
import { useAdminLocation } from "@/hooks/use-admin-locations";

interface LocationDetailDialogProps {
  locationId: string | null;
  config: LocationKindConfig;
  onClose: () => void;
  onEdit: (location: AdminLocation) => void;
  onSetActive: (location: AdminLocation, active: boolean) => Promise<void>;
  onDelete: (location: AdminLocation) => Promise<void>;
}

/**
 * Read-only location details fetched fresh by id, with edit, activate /
 * confirmed deactivate and guarded delete actions. Referenced locations can
 * only be deactivated, never deleted.
 */
export function LocationDetailDialog({
  locationId,
  config,
  onClose,
  onEdit,
  onSetActive,
  onDelete,
}: LocationDetailDialogProps) {
  return (
    <Dialog.Root
      open={locationId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {locationId !== null ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="location-detail-dialog"
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,780px)] w-[min(95vw,640px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <LocationDetailContent
              locationId={locationId}
              config={config}
              onEdit={onEdit}
              onSetActive={onSetActive}
              onDelete={onDelete}
            />
          </Dialog.Popup>
        </Dialog.Portal>
      ) : null}
    </Dialog.Root>
  );
}

function LocationDetailContent({
  locationId,
  config,
  onEdit,
  onSetActive,
  onDelete,
}: {
  locationId: string;
  config: LocationKindConfig;
  onEdit: (location: AdminLocation) => void;
  onSetActive: (location: AdminLocation, active: boolean) => Promise<void>;
  onDelete: (location: AdminLocation) => Promise<void>;
}) {
  const detailQuery = useAdminLocation(config, locationId);
  const location = detailQuery.data;
  const [togglePending, setTogglePending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const isNotFound =
    detailQuery.isError &&
    detailQuery.error instanceof ApiError &&
    detailQuery.error.status === 404;
  const blockedFromDelete = Boolean(location?.inUse);
  const hintId = `location-delete-hint-${locationId}`;

  async function handleActivate() {
    if (!location || togglePending) return;
    setTogglePending(true);
    setActionError(null);
    try {
      await onSetActive(location, true);
    } catch (caught) {
      setActionError(
        getApiErrorMessage(caught, `We couldn't activate this ${config.singular}.`),
      );
    } finally {
      setTogglePending(false);
    }
  }

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            {config.Singular} · admin record
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
            {location ? location.name : `${config.Singular} details`}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {location
              ? `Saved details for ${location.name}. Existing collection requests keep their own saved snapshot.`
              : `View this ${config.singular}'s details, availability and usage.`}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label={`Close ${config.singular} details`}
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "shrink-0 rounded-full",
          )}
        >
          <XIcon aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
        {detailQuery.isPending ? (
          <div className="space-y-4" role="status" aria-label={`Loading ${config.singular} details`}>
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-20 w-full rounded-2xl" />
            <span className="sr-only">Loading details…</span>
          </div>
        ) : detailQuery.isError || !location ? (
          <div role="alert" className="space-y-4 py-4">
            <FormAlert tone="error">
              {isNotFound
                ? `That ${config.singular} was deleted or could not be found. Close this panel and refresh the list.`
                : getApiErrorMessage(
                    detailQuery.error,
                    `We couldn't load this ${config.singular}. Please try again.`,
                  )}
            </FormAlert>
            {!isNotFound ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => void detailQuery.refetch()}
                loading={detailQuery.isFetching}
              >
                {!detailQuery.isFetching ? <RotateCcwIcon aria-hidden="true" /> : null}
                Try again
              </Button>
            ) : null}
          </div>
        ) : (
          <div data-location-detail={location.id} className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <LocationStatusBadge active={location.active} />
              <LocationUsageBadge inUse={location.inUse} />
            </div>

            <div className="rounded-2xl bg-accent/55 p-4 ring-1 ring-primary/10">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                {config.placeLabel}
              </p>
              <p className="mt-1.5 flex items-start gap-2 text-base leading-snug font-medium text-foreground">
                <MapPinIcon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                {locationPlace(location, config)}
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold tracking-[-0.025em]">
                Short description
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {location.description}
              </p>
            </div>

            <div className="rounded-2xl bg-muted/55 p-4 ring-1 ring-foreground/5">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Collection usage
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm leading-snug text-foreground/85">
                <Link2Icon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                {location.inUse
                  ? `Collection records reference this ${config.singular}, so it can only be deactivated, not deleted.`
                  : `No collection record references this ${config.singular}, so it can be safely deleted.`}
              </p>
            </div>

            <dl className="grid gap-2 rounded-2xl bg-muted/40 p-4 text-xs ring-1 ring-foreground/5 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Created</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(location.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last updated</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(location.updatedAt)}
                </dd>
              </div>
            </dl>

            {actionError ? <FormAlert tone="error">{actionError}</FormAlert> : null}
          </div>
        )}
      </div>

      {location ? (
        <div className="flex shrink-0 flex-col gap-3 border-t border-border/70 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(location)}
              data-slot="location-detail-edit"
            >
              <PencilIcon aria-hidden="true" />
              Edit {config.singular}
            </Button>
            {location.active ? (
              <ConfirmDialog
                triggerLabel={
                  <>
                    <BanIcon aria-hidden="true" />
                    Deactivate
                  </>
                }
                triggerVariant="outline"
                triggerSize="sm"
                triggerClassName="border-border"
                title={`Deactivate ${location.name}?`}
                description={
                  <span className="flex items-start gap-2">
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      {location.name} will be hidden from new selections. Existing
                      collection requests keep their saved details, and you can
                      reactivate it at any time.
                    </span>
                  </span>
                }
                confirmLabel={`Deactivate ${config.singular}`}
                pendingLabel="Deactivating…"
                cancelLabel="Keep active"
                onConfirm={async () => {
                  setActionError(null);
                  try {
                    await onSetActive(location, false);
                  } catch (caught) {
                    setActionError(
                      getApiErrorMessage(
                        caught,
                        `We couldn't deactivate this ${config.singular}.`,
                      ),
                    );
                    throw caught;
                  }
                }}
              />
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={togglePending}
                disabled={togglePending}
                onClick={() => void handleActivate()}
                data-slot="location-detail-toggle"
              >
                {!togglePending ? <RotateCcwIcon aria-hidden="true" /> : null}
                Activate
              </Button>
            )}
          </div>

          {blockedFromDelete ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled
              aria-describedby={hintId}
              data-slot="location-detail-delete-blocked"
            >
              <Trash2Icon aria-hidden="true" />
              Delete {config.singular}
            </Button>
          ) : (
            <ConfirmDialog
              open={deleteConfirmOpen}
              onOpenChange={setDeleteConfirmOpen}
              triggerLabel={
                <>
                  <Trash2Icon aria-hidden="true" />
                  Delete {config.singular}
                </>
              }
              triggerVariant="destructive"
              triggerSize="sm"
              title={`Delete ${location.name}?`}
              description={
                <span className="flex items-start gap-2">
                  <CircleAlertIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>
                    {location.name} will be removed from the admin list and public
                    selections, and its name becomes available again. This cannot
                    be undone from the admin panel.
                  </span>
                </span>
              }
              confirmLabel={`Delete ${config.singular}`}
              pendingLabel="Deleting…"
              cancelLabel={`Keep ${config.singular}`}
              onConfirm={async () => {
                await onDelete(location);
              }}
            />
          )}
          <p
            id={hintId}
            className="text-xs leading-relaxed text-muted-foreground sm:order-last sm:max-w-48 sm:text-right"
          >
            {blockedFromDelete
              ? "In use by collection records — deactivate instead. Saved request records stay intact."
              : `Deleting is only available while no collection record references this ${config.singular}.`}
          </p>
        </div>
      ) : null}
    </>
  );
}
