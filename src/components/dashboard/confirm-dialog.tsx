"use client";

import { useState, type ReactNode } from "react";
import { CircleAlertIcon } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";

interface ConfirmDialogProps {
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  pendingLabel?: string;
  cancelLabel?: string;
  /** Use destructive styling for delete, cancel, reject or deactivate actions. */
  destructive?: boolean;
  /** Async action; the dialog stays open with an error until it resolves. */
  onConfirm: () => void | Promise<void>;
  /** Render the trigger as a styled button (usually destructive/outline). */
  triggerLabel: ReactNode;
  triggerVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost";
  triggerSize?: "default" | "sm" | "lg" | "xs" | "icon" | "icon-sm" | "icon-xs";
  triggerClassName?: string;
  triggerDisabled?: boolean;
  /** Controlled open state (optional). Uncontrolled by default. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Accessible confirmation dialog for destructive actions. Base UI AlertDialog
 * handles focus trapping, Escape and ARIA; this wrapper adds consistent
 * pending and error states and keeps the dialog open when the action fails.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel = "Confirm",
  pendingLabel,
  cancelLabel = "Keep it",
  destructive = true,
  onConfirm,
  triggerLabel,
  triggerVariant,
  triggerSize = "sm",
  triggerClassName,
  triggerDisabled = false,
  open,
  onOpenChange,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  function setOpen(next: boolean) {
    if (pending) return;
    if (!next) setError(null);
    if (isControlled) {
      onOpenChange?.(next);
    } else {
      setInternalOpen(next);
    }
  }

  async function handleConfirm() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await onConfirm();
      setPending(false);
      setOpen(false);
    } catch (caught) {
      setPending(false);
      setError(
        caught instanceof Error && caught.message
          ? caught.message
          : "Something went wrong. Please try again.",
      );
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={setOpen}>
      <AlertDialogTrigger
        disabled={triggerDisabled}
        className={cn(
          buttonVariants({
            variant: triggerVariant ?? (destructive ? "destructive" : "outline"),
            size: triggerSize,
          }),
          triggerClassName,
        )}
      >
        {triggerLabel}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm leading-snug text-foreground"
          >
            <CircleAlertIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
            <span>{error}</span>
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending} size="sm">
            {cancelLabel}
          </AlertDialogCancel>
          <button
            type="button"
            disabled={pending}
            onClick={() => void handleConfirm()}
            className={cn(
              buttonVariants({
                variant: destructive ? "destructive" : "default",
                size: "sm",
              }),
            )}
          >
            {pending ? (
              <Spinner label="Working" className="size-4" />
            ) : null}
            {pending ? (pendingLabel ?? "Working…") : confirmLabel}
          </button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
