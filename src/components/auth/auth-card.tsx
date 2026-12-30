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
    <div className="space-y-6">
      <header className="space-y-4">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.06] py-1 pr-3 pl-2.5 text-primary">
          <span aria-hidden="true" className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-50 motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
          </span>
          <span className="metric text-[10px] leading-none font-medium tracking-[0.2em] uppercase">
            {eyebrow}
          </span>
        </p>
        <div className="space-y-2.5">
          <h1 className="font-display text-[2.05rem] leading-[1.03] font-semibold tracking-[-0.04em] text-foreground sm:text-[2.45rem]">
            {title}
          </h1>
          <p className="max-w-[46ch] text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
            {description}
          </p>
        </div>
      </header>
      {children}
      {footer ? (
        <div className="border-t border-border/70 pt-5 text-sm text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </div>
  );
}
