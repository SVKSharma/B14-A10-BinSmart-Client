import type { ReactNode } from "react";
import { cn } from "cn";

interface SectionIntroProps {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}

/** Shared editorial section heading for public pages. */
export function SectionIntro({
  id,
  eyebrow,
  title,
  description,
  className,
}: SectionIntroProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="metric text-xs font-medium tracking-[0.2em] text-primary uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-3 font-display text-3xl leading-[1.12] font-semibold tracking-[-0.035em] text-balance sm:text-4xl lg:text-5xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
