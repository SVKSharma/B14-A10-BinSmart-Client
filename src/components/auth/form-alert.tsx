"use client";

import { CircleAlertIcon, CircleCheckIcon, InfoIcon } from "lucide-react";
import { cn } from "cn";

interface FormAlertProps {
  tone?: "error" | "info" | "success";
  children: React.ReactNode;
  className?: string;
}

const TONES = {
  error:
    "border-destructive/30 bg-destructive/8 text-foreground [&_svg]:text-destructive",
  info: "border-primary/25 bg-accent text-foreground [&_svg]:text-primary",
  success:
    "border-primary/25 bg-primary/8 text-foreground [&_svg]:text-primary",
} as const;

/** Form-level feedback banner, announced immediately to assistive tech. */
export function FormAlert({ tone = "error", children, className }: FormAlertProps) {
  const Icon =
    tone === "error" ? CircleAlertIcon : tone === "success" ? CircleCheckIcon : InfoIcon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "auth-alert flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-relaxed",
        TONES[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
