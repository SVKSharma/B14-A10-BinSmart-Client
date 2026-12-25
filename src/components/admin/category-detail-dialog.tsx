"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import {
  BanIcon,
  CircleAlertIcon,
  Link2Icon,
  PencilIcon,
  RotateCcwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { cn } from "cn";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import {
  ADMIN_CATEGORY_EXAMPLES_MAX,
  type AdminCategory,
} from "@/lib/admin-categories";
import { formatDhakaDateTime } from "@/lib/format";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CategoryCatalogPill,
  CategoryPrice,
  CategoryStatusBadge,
  CategoryUsageBadge,
} from "@/components/admin/category-badges";
import { useAdminCategory } from "@/hooks/use-admin-categories";

interface CategoryDetailDialogProps {
  /** Id of the selected category; null closes the dialog. */
  categoryId: string | null;
  onClose: () => void;
  onEdit: (category: AdminCategory) => void;
  onSetActive: (category: AdminCategory, active: boolean) => Promise<void>;
  onDelete: (category: AdminCategory) => Promise<void>;
}

/**
 * Read-only category details with the admin's next actions. The fresh record
 * is fetched by id whenever the dialog opens so pricing/usage never come from
 * a stale table row. Edit and deactivate/delete actions live in the footer;
 * destructive ones require confirmation (AlertDialog via ConfirmDialog).
 */
export function CategoryDetailDialog({
  categoryId,
  onClose,
  onEdit,
  onSetActive,
  onDelete,
}: CategoryDetailDialogProps) {
  return (
    <Dialog.Root
      open={categoryId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {categoryId !== null ? (
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-[#07130F]/60 backdrop-blur-xs duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 motion-reduce:animate-none" />
          <Dialog.Popup
            data-slot="category-detail-dialog"
            className="fixed top-1/2 left-1/2 z-50 flex max-h-[min(92dvh,860px)] w-[min(95vw,780px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-2xl outline-none duration-200 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 motion-reduce:animate-none"
          >
            <CategoryDetailContent
              categoryId={categoryId}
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

function CategoryDetailContent({
  categoryId,
  onEdit,
  onSetActive,
  onDelete,
}: {
  categoryId: string;
  onEdit: (category: AdminCategory) => void;
  onSetActive: (category: AdminCategory, active: boolean) => Promise<void>;
  onDelete: (category: AdminCategory) => Promise<void>;
}) {
  const detailQuery = useAdminCategory(categoryId);
  const category = detailQuery.data;
  const [togglePending, setTogglePending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const isNotFound =
    detailQuery.isError &&
    detailQuery.error instanceof ApiError &&
    detailQuery.error.status === 404;

  async function handleActivate() {
    if (!category || togglePending) return;
    setTogglePending(true);
    setActionError(null);
    try {
      await onSetActive(category, true);
    } catch (caught) {
      setActionError(
        getApiErrorMessage(
          caught,
          "We couldn't activate this category. Please try again.",
        ),
      );
    } finally {
      setTogglePending(false);
    }
  }

  const blockedFromDelete = Boolean(category?.inUse);
  const inUseHintId = `category-delete-hint-${categoryId}`;

  return (
    <>
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border/70 bg-card px-5 py-4 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <p className="metric text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
            Waste category · admin record
          </p>
          <Dialog.Title className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance sm:text-3xl">
            {category ? category.name : "Category details"}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {category
              ? `Saved details for ${category.name}. Existing pickup requests keep their own saved category snapshot.`
              : "View this category's pricing, accepted waste examples and catalog status."}
          </Dialog.Description>
        </div>
        <Dialog.Close
          aria-label="Close category details"
          className={cn(
            buttonVariants({ variant: "outline", size: "icon-sm" }),
            "shrink-0 rounded-full",
          )}
        >
          <XIcon aria-hidden="true" />
        </Dialog.Close>
      </div>

      <div
        data-slot="category-detail-body"
        className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6"
      >
        {detailQuery.isPending ? (
          <div className="space-y-5" role="status" aria-label="Loading category details">
            <Skeleton className="aspect-[16/7] w-full rounded-[1.5rem]" />
            <Skeleton className="h-4 w-2/3" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
            <Skeleton className="h-24 w-full rounded-2xl" />
            <span className="sr-only">Loading category details…</span>
          </div>
        ) : detailQuery.isError || !category ? (
          <div role="alert" className="space-y-4 py-4">
            <FormAlert tone="error">
              {isNotFound
                ? "That category was deleted or could not be found. Close this panel and refresh the list."
                : getApiErrorMessage(
                    detailQuery.error,
                    "We couldn't load this category. Please try again.",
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
          <div data-category-detail={category.slug} className="space-y-5">
            <div className="relative aspect-[16/8] overflow-hidden rounded-[1.5rem] bg-muted ring-1 ring-foreground/10">
              <Image
                src={category.image.url}
                alt={`${category.name} category image`}
                fill
                unoptimized
                sizes="(min-width: 640px) 700px, 94vw"
                className="object-cover"
              />
              <span className="absolute top-3 left-3">
                <CategoryCatalogPill active={category.active} />
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <CategoryStatusBadge active={category.active} />
              <CategoryUsageBadge inUse={category.inUse} />
              <span className="metric inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                /{category.slug}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {category.description}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-accent/55 p-4 ring-1 ring-primary/10">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Collection price per kg
                </p>
                <div className="mt-1">
                  <CategoryPrice poisha={category.pricePerKgPoisha} size="lg" />
                </div>
                <p className="metric mt-1.5 text-xs text-muted-foreground">
                  {category.pricePerKgPoisha.toLocaleString("en-US")} poisha stored
                </p>
              </div>
              <div className="rounded-2xl bg-muted/55 p-4 ring-1 ring-foreground/5">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Pickup usage{" "}
                  <span className="metric normal-case">
                    {category.inUse ? "· linked to requests" : "· unused"}
                  </span>
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm leading-snug text-foreground/85">
                  <Link2Icon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-primary"
                  />
                  {category.inUse
                    ? "Collection records reference this category, so it can only be deactivated, not deleted."
                    : "No collection record references this category, so it can be safely deleted."}
                </p>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold tracking-[-0.025em]">
                  Accepted waste examples
                </h3>
                <span className="metric text-xs text-muted-foreground">
                  {category.acceptedExamples.length} / {ADMIN_CATEGORY_EXAMPLES_MAX}
                </span>
              </div>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {category.acceptedExamples.map((example) => (
                  <li
                    key={example}
                    className="flex items-start gap-2 rounded-xl bg-background/70 px-3 py-2.5 text-sm leading-snug ring-1 ring-foreground/5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                    />
                    <span>{example}</span>
                  </li>
                ))}
              </ul>
            </div>

            <dl className="grid gap-2 rounded-2xl bg-muted/40 p-4 text-xs ring-1 ring-foreground/5 sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Created</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(category.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last updated</dt>
                <dd className="metric mt-0.5 text-foreground">
                  {formatDhakaDateTime(category.updatedAt)}
                </dd>
              </div>
            </dl>

            {actionError ? <FormAlert tone="error">{actionError}</FormAlert> : null}
          </div>
        )}
      </div>

      {category ? (
        <div className="flex shrink-0 flex-col gap-3 border-t border-border/70 bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(category)}
              data-slot="category-detail-edit"
            >
              <PencilIcon aria-hidden="true" />
              Edit category
            </Button>
            {category.active ? (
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
                title={`Deactivate ${category.name}?`}
                description={
                  <span className="flex items-start gap-2">
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0"
                    />
                    <span>
                      {category.name} will be hidden from the public website and
                      new pickup requests. Existing requests keep their saved
                      category details, and you can reactivate it at any time.
                    </span>
                  </span>
                }
                confirmLabel="Deactivate category"
                pendingLabel="Deactivating…"
                cancelLabel="Keep active"
                onConfirm={async () => {
                  setActionError(null);
                  try {
                    await onSetActive(category, false);
                  } catch (caught) {
                    setActionError(
                      getApiErrorMessage(
                        caught,
                        "We couldn't deactivate this category. Please try again.",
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
                data-slot="category-detail-toggle"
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
              aria-describedby={inUseHintId}
              data-slot="category-detail-delete-blocked"
            >
              <Trash2Icon aria-hidden="true" />
              Delete category
            </Button>
          ) : (
            <ConfirmDialog
              open={deleteConfirmOpen}
              onOpenChange={setDeleteConfirmOpen}
              triggerLabel={
                <>
                  <Trash2Icon aria-hidden="true" />
                  Delete category
                </>
              }
              triggerVariant="destructive"
              triggerSize="sm"
              title={`Delete ${category.name}?`}
              description={
                <span className="flex items-start gap-2">
                  <CircleAlertIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0"
                  />
                  <span>
                    {category.name} will be removed from the admin list and the
                    public catalog, and its slug becomes available again. This
                    cannot be undone from the admin panel.
                  </span>
                </span>
              }
              confirmLabel="Delete category"
              pendingLabel="Deleting…"
              cancelLabel="Keep category"
              onConfirm={async () => {
                await onDelete(category);
              }}
            />
          )}
          <p
            id={inUseHintId}
            className="text-xs leading-relaxed text-muted-foreground sm:order-last sm:max-w-56 sm:text-right"
          >
            {blockedFromDelete
              ? "In use by collection records — deactivate instead. Saved request records stay intact."
              : "Deleting is only available while no collection record references this category."}
          </p>
        </div>
      ) : null}
    </>
  );
}
