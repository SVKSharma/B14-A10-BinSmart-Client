"use client";

import { CheckIcon } from "lucide-react";
import { cn } from "cn";

const RULES = [
  { label: "8+ characters", test: (value: string) => value.length >= 8 },
  {
    label: "letter + number",
    test: (value: string) => /\p{L}/u.test(value) && /\d/.test(value),
  },
  {
    label: "12+ characters",
    test: (value: string) => value.length >= 12,
  },
] as const;

const LABELS = ["", "Starting", "Forming", "Solid", "Strong signal"] as const;

/** Live password signal meter shown while a new password is being typed. */
export function PasswordStrength({ password }: { password: string }) {
  const rules = RULES.map((rule) => ({ ...rule, met: rule.test(password) }));
  const coreReady = rules[0].met && rules[1].met;
  const bonus = rules[2].met;
  const mixed = /[^A-Za-z0-9]/.test(password) || (password.length >= 16 && bonus);
  const score = !password
    ? 0
    : Math.min(4, 1 + (rules[0].met ? 1 : 0) + (coreReady ? 1 : 0) + (bonus && mixed ? 1 : 0));

  return (
    <div className="auth-strength" data-score={score}>
      <div className="flex items-center justify-between gap-3">
        <span className="metric text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
          Signal strength
        </span>
        <span className="text-[11px] font-medium text-foreground/80">
          {LABELS[score]}
        </span>
      </div>
      <div
        role="meter"
        aria-label="Password strength"
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={score}
        className="mt-1.5 grid grid-cols-4 gap-1.5"
      >
        {[1, 2, 3, 4].map((bar) => (
          <span key={bar} className="auth-strength__bar" data-lit={score >= bar} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {rules.map((rule) => (
          <span
            key={rule.label}
            data-met={rule.met}
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] leading-none transition-colors duration-300",
              rule.met
                ? "border-primary/35 bg-primary/10 text-foreground"
                : "border-border/70 bg-transparent text-muted-foreground",
            )}
          >
            <CheckIcon aria-hidden="true" className="size-2.5" />
            {rule.label}
          </span>
        ))}
      </div>
    </div>
  );
}
