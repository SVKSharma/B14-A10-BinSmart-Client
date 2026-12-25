import * as React from "react";
import { CircleAlertIcon } from "lucide-react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";

interface FormFieldProps {
  id: string;
  label: React.ReactNode;
  children: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  labelClassName?: string;
}

/**
 * Accessible field wrapper: label, optional description, error message and
 * automatic id / aria-describedby / aria-invalid wiring on the child control.
 */
export function FormField({
  id,
  label,
  children,
  description,
  error,
  required = false,
  className,
  labelClassName,
}: FormFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const control = React.isValidElement<Record<string, unknown>>(children)
    ? React.cloneElement(children, {
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })
    : children;

  return (
    <div data-slot="form-field" className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={id} className={cn("leading-snug", labelClassName)}>
        {label}
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </Label>
      {control}
      {description ? (
        <p id={descriptionId} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 text-sm leading-snug text-destructive"
        >
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
