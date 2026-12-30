import { cn } from "cn";

interface BrandLogoProps {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  showWordmark?: boolean;
}

/**
 * Brand mark: a lime bin-lid disc with a circular material loop and leaf.
 * Fixed ink/lime colours stay recognisable in both themes.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className={cn("size-10 shrink-0", className)}
    >
      <circle cx="20" cy="20" r="19" fill="#C9F26B" />
      <path
        d="M8.9 23A12 12 0 0 1 28.6 11.9"
        fill="none"
        stroke="#10231B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M31.1 17A12 12 0 0 1 11.4 28.1"
        fill="none"
        stroke="#10231B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M20 12.1c4.9 3.4 5.3 8.5 0 14.4-5.3-5.9-4.9-11 0-14.4Z"
        fill="#10231B"
      />
      <path
        d="M20 14.7c1.7 2.9 1.6 6.4 0 9.4"
        fill="none"
        stroke="#C9F26B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandLogo({
  className,
  markClassName,
  wordmarkClassName,
  showWordmark = true,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 leading-none text-foreground",
        className,
      )}
      {...(!showWordmark ? { role: "img", "aria-label": "Bin Smart" } : {})}
    >
      <BrandMark className={markClassName} />
      {showWordmark ? (
        <span
          className={cn(
            "block translate-y-[0.035em] font-display text-[1.375rem] leading-none font-semibold tracking-[-0.035em]",
            wordmarkClassName,
          )}
        >
          Bin <span className="text-primary">Smart</span>
        </span>
      ) : null}
    </span>
  );
}
