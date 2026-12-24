import type { ReactNode } from "react";

interface AuthCardProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Editorial heading block shared by every auth form. */
export function AuthCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="space-y-7">
      <div className="space-y-2.5">
        <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
          {eyebrow}
        </p>
        <h1 className="font-display text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.035em] text-foreground sm:text-[2.5rem]">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {children}
      {footer ? (
        <div className="border-t border-border pt-5 text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
