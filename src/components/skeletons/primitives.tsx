import type { ReactNode } from "react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shared, layout-accurate skeleton building blocks used by route-level
 * `loading.tsx` files and data-region fallbacks. Every block is purely
 * presentational; `SkeletonRegion` announces once and hides the shapes.
 */
export function SkeletonRegion({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={className}
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

const LINE_WIDTHS = ["w-full", "w-5/6", "w-2/3", "w-3/4", "w-1/2"];

export function PageHeaderSkeleton({
  actions = 1,
  description = true,
  className,
}: {
  actions?: number;
  description?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between",
        className,
      )}
    >
      <div className="min-w-0 max-w-2xl space-y-2.5">
        <Skeleton className="h-3 w-28 rounded-full" />
        <Skeleton className="h-9 w-64 max-w-full rounded-xl sm:h-10 sm:w-80" />
        {description ? (
          <div className="space-y-2 pt-0.5">
            <Skeleton className="h-4 w-full max-w-md rounded-full" />
            <Skeleton className="h-4 w-2/3 max-w-sm rounded-full" />
          </div>
        ) : null}
      </div>
      {actions > 0 ? (
        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
          {Array.from({ length: actions }, (_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-11 rounded-full",
                index === 0 ? "w-32" : "w-24",
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-5 ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-20 rounded-full" />
        <Skeleton className="size-9 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-8 w-24 rounded-lg" />
      <Skeleton className="mt-2.5 h-3 w-28 rounded-full" />
    </div>
  );
}

export function StatGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function FilterBarSkeleton({
  selects = 2,
  search = true,
  sort = false,
  refresh = true,
  className,
}: {
  selects?: number;
  search?: boolean;
  sort?: boolean;
  refresh?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-4 ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {search ? (
          <Skeleton className="h-11 w-full rounded-xl lg:max-w-sm" />
        ) : null}
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {Array.from({ length: selects }, (_, index) => (
            <Skeleton
              key={`select-${index}`}
              className="h-11 w-full rounded-xl sm:w-36"
            />
          ))}
          {sort ? <Skeleton className="h-11 w-full rounded-xl sm:w-44" /> : null}
        </div>
        {refresh ? (
          <Skeleton className="h-11 w-28 shrink-0 rounded-full" />
        ) : null}
      </div>
    </div>
  );
}

export function DataTableSkeleton({
  rows = 6,
  columns = 5,
  mobileCards = true,
  className,
}: {
  rows?: number;
  columns?: number;
  mobileCards?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="hidden overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 md:block">
        <div className="flex items-center gap-4 border-b border-border/70 bg-muted/35 px-5 py-3.5">
          {Array.from({ length: columns }, (_, index) => (
            <Skeleton
              key={`head-${index}`}
              className={cn(
                "h-3 rounded-full",
                index === 0 ? "w-32 flex-1" : "w-20 shrink-0",
              )}
            />
          ))}
        </div>
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div
            key={`row-${rowIndex}`}
            className="flex items-center gap-4 border-b border-border/60 px-5 py-4 last:border-b-0"
          >
            {Array.from({ length: columns }, (_, colIndex) => (
              <div
                key={`cell-${rowIndex}-${colIndex}`}
                className={cn(
                  "min-w-0 space-y-2",
                  colIndex === 0 ? "flex-1" : "w-20 shrink-0",
                )}
              >
                <Skeleton
                  className={cn(
                    "h-3.5 rounded-full",
                    colIndex === 0 ? "w-3/4" : "w-full",
                  )}
                />
                {colIndex === 0 ? (
                  <Skeleton className="h-3 w-1/2 rounded-full" />
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>

      {mobileCards ? (
        <div className="grid gap-3 md:hidden">
          {Array.from({ length: Math.min(rows, 4) }, (_, index) => (
            <div
              key={`card-${index}`}
              className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10"
            >
              <div className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-1/2 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-3 w-2/3 rounded-full" />
              <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                <Skeleton className="h-3 w-24 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-3 w-36 rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-3 w-12 rounded-full" />
          <Skeleton className="size-9 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function ListRowsSkeleton({
  rows = 5,
  withIcon = true,
  withAmount = true,
  className,
}: {
  rows?: number;
  withIcon?: boolean;
  withAmount?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("space-y-1", className)}>
      {Array.from({ length: rows }, (_, index) => (
        <li
          key={index}
          className="flex items-center gap-3 rounded-xl px-1 py-2.5"
        >
          {withIcon ? (
            <Skeleton className="size-10 shrink-0 rounded-xl" />
          ) : null}
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2 rounded-full" />
            <Skeleton className="h-3 w-2/3 rounded-full" />
          </div>
          {withAmount ? (
            <div className="shrink-0 space-y-2">
              <Skeleton className="ml-auto h-4 w-16 rounded-full" />
              <Skeleton className="ml-auto h-3 w-12 rounded-full" />
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function ChartSkeleton({
  variant = "bar",
  className,
}: {
  variant?: "bar" | "line" | "donut" | "horizontal";
  className?: string;
}) {
  const heights = [42, 58, 36, 70, 52, 80, 64, 46, 74, 60, 50, 68];
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-5 ring-1 ring-foreground/10",
        className,
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-4 w-40 rounded-full" />
        <Skeleton className="h-3 w-56 max-w-full rounded-full" />
      </div>
      <div className="mt-6">
        {variant === "donut" ? (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
            <Skeleton className="size-36 shrink-0 rounded-full" />
            <div className="w-full max-w-40 space-y-3">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <Skeleton className="size-2.5 rounded-full" />
                  <Skeleton className="h-3 flex-1 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        ) : variant === "horizontal" ? (
          <div className="space-y-3.5">
            {[0, 1, 2, 3, 4].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <Skeleton className="h-3 w-20 shrink-0 rounded-full" />
                <Skeleton
                  className="h-5 rounded-full"
                  style={{ width: `${88 - item * 14}%` }}
                />
              </div>
            ))}
          </div>
        ) : variant === "line" ? (
          <div className="flex h-44 items-end gap-2 border-b border-l border-border/60 px-3 pb-0">
            {heights.slice(0, 8).map((height, index) => (
              <Skeleton
                key={index}
                className="flex-1 rounded-t-lg"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        ) : (
          <div className="flex h-44 items-end gap-2 border-b border-l border-border/60 px-3">
            {heights.map((height, index) => (
              <Skeleton
                key={index}
                className="flex-1 rounded-t-lg"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function DetailHeaderSkeleton({ actions = 1 }: { actions?: number }) {
  return (
    <div className="space-y-4">
      <Skeleton className="h-4 w-36 rounded-full" />
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-8 w-64 max-w-full rounded-xl sm:h-9" />
          <div className="flex flex-wrap gap-2">
            <Skeleton className="h-6 w-24 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>
        {actions > 0 ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: actions }, (_, index) => (
              <Skeleton
                key={index}
                className="h-11 w-28 rounded-full"
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function InfoCardSkeleton({
  title = true,
  lines = 3,
  className,
  children,
}: {
  title?: boolean;
  lines?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-5 ring-1 ring-foreground/10",
        className,
      )}
    >
      {title ? (
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-4 w-36 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ) : null}
      {children ? (
        <div className={cn(title && "mt-5")}>{children}</div>
      ) : (
        <div className={cn("space-y-3", title && "mt-5")}>
          {Array.from({ length: lines }, (_, index) => (
            <Skeleton
              key={index}
              className={cn(
                "h-3.5 rounded-full",
                LINE_WIDTHS[index % LINE_WIDTHS.length],
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TimelineSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-5">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="relative flex gap-3.5">
          {index < rows - 1 ? (
            <span
              aria-hidden="true"
              className="absolute top-6 left-[11px] h-[calc(100%+0.4rem)] w-px bg-border"
            />
          ) : null}
          <Skeleton className="relative size-6 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2 pt-0.5">
            <Skeleton className="h-3.5 w-32 rounded-full" />
            <Skeleton className="h-3 w-2/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FormCardSkeleton({
  fields = 3,
  className,
  children,
}: {
  fields?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6",
        className,
      )}
    >
      <div className="space-y-2">
        <Skeleton className="h-4 w-36 rounded-full" />
        <Skeleton className="h-3 w-56 max-w-full rounded-full" />
      </div>
      {children ?? (
        <div className="mt-6 space-y-5">
          {Array.from({ length: fields }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}
          <div className="flex gap-2 pt-1">
            <Skeleton className="h-11 w-32 rounded-full" />
            <Skeleton className="h-11 w-24 rounded-full" />
          </div>
        </div>
      )}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton actions={0} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <FormCardSkeleton fields={0}>
            <div className="mt-6 space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <Skeleton className="size-20 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-10 w-36 rounded-full" />
                  <Skeleton className="h-3 w-44 rounded-full" />
                </div>
              </div>
              {[0, 1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-3 w-24 rounded-full" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </div>
              ))}
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-11 w-28 rounded-full" />
                <Skeleton className="h-11 w-24 rounded-full" />
              </div>
            </div>
          </FormCardSkeleton>
        </div>
        <InfoCardSkeleton lines={4} />
      </div>
    </div>
  );
}

export function ChatSkeleton() {
  return (
    <div className="space-y-6">
      <PageHeaderSkeleton actions={0} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:col-span-2">
          <div className="flex h-[26rem] flex-col justify-between gap-4 rounded-xl bg-muted/25 p-4">
            <div className="space-y-4">
              <div className="flex gap-2.5">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="w-3/4 space-y-2 rounded-2xl bg-card p-3 ring-1 ring-foreground/10">
                  <Skeleton className="h-3.5 w-full rounded-full" />
                  <Skeleton className="h-3.5 w-2/3 rounded-full" />
                </div>
              </div>
              <div className="flex justify-end">
                <Skeleton className="h-12 w-1/2 rounded-2xl" />
              </div>
              <div className="flex gap-2.5">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="w-2/3 space-y-2 rounded-2xl bg-card p-3 ring-1 ring-foreground/10">
                  <Skeleton className="h-3.5 w-full rounded-full" />
                  <Skeleton className="h-3.5 w-4/5 rounded-full" />
                  <Skeleton className="h-3.5 w-1/2 rounded-full" />
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} className="h-8 w-28 rounded-full" />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-12 flex-1 rounded-2xl" />
                <Skeleton className="size-12 shrink-0 rounded-full" />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <InfoCardSkeleton lines={4} />
          <InfoCardSkeleton lines={3} />
        </div>
      </div>
    </div>
  );
}

export function ResultCardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div className="rounded-3xl bg-card p-6 text-center ring-1 ring-foreground/10 sm:p-10">
        <Skeleton className="mx-auto size-16 rounded-full" />
        <Skeleton className="mx-auto mt-5 h-8 w-56 max-w-full rounded-xl" />
        <Skeleton className="mx-auto mt-3 h-4 w-3/4 max-w-sm rounded-full" />
        <Skeleton className="mx-auto mt-6 h-10 w-36 rounded-xl" />
        <div className="mt-8 space-y-3 rounded-2xl bg-muted/35 p-4 text-left">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex items-center justify-between gap-4">
              <Skeleton className="h-3 w-28 rounded-full" />
              <Skeleton className="h-3 w-36 rounded-full" />
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Skeleton className="h-11 w-36 rounded-full" />
          <Skeleton className="h-11 w-28 rounded-full" />
        </div>
      </div>
      <InfoCardSkeleton lines={3} />
    </div>
  );
}

export function CardGridSkeleton({
  count = 6,
  variant = "service",
  className,
}: {
  count?: number;
  variant?: "service" | "category";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
        className,
      )}
    >
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col rounded-[2rem] bg-card p-2.5 ring-1 ring-foreground/10"
        >
          <Skeleton
            className={cn(
              "w-full rounded-[1.55rem]",
              variant === "service" ? "aspect-[16/10]" : "aspect-[4/3]",
            )}
          />
          <div className="flex flex-1 flex-col px-3.5 pt-5 pb-4 sm:px-4">
            {variant === "service" ? (
              <div className="flex items-start gap-3">
                <Skeleton className="size-11 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-6 w-3/4 rounded-lg" />
                  <Skeleton className="h-3 w-1/2 rounded-full" />
                </div>
              </div>
            ) : (
              <Skeleton className="h-7 w-3/5 rounded-lg" />
            )}
            <div className="mt-4 space-y-2">
              <Skeleton className="h-3.5 w-full rounded-full" />
              <Skeleton className="h-3.5 w-5/6 rounded-full" />
              <Skeleton className="h-3.5 w-2/3 rounded-full" />
            </div>
            <div className="mt-4 rounded-2xl bg-muted/45 p-3.5">
              <Skeleton className="h-2.5 w-24 rounded-full" />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between gap-3 border-t border-border/70 pt-4">
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-16 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-lg" />
              </div>
              <Skeleton className="h-4 w-20 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-11 w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AuthCardSkeleton({
  variant = "login",
}: {
  variant?:
    | "login"
    | "register"
    | "complete-profile"
    | "change-password"
    | "continue";
}) {
  const fields =
    variant === "register"
      ? 4
      : variant === "login"
        ? 0
        : variant === "complete-profile"
          ? 1
          : variant === "change-password"
            ? 2
            : 0;

  if (variant === "continue") {
    return (
      <div className="space-y-6 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
        <Skeleton className="size-12 rounded-full" />
        <div className="space-y-2.5">
          <Skeleton className="h-8 w-2/3 rounded-xl" />
          <Skeleton className="h-4 w-full rounded-full" />
          <Skeleton className="h-4 w-3/4 rounded-full" />
        </div>
        <Skeleton className="h-11 w-40 rounded-full" />
      </div>
    );
  }

  const showModeSwitch = variant === "login" || variant === "register";

  return (
    <div>
      {showModeSwitch ? (
        <Skeleton className="mb-5 h-12 w-full rounded-full" />
      ) : null}
      <div className="space-y-6">
        <div className="space-y-4">
          <Skeleton className="h-6 w-32 rounded-full" />
          <div className="space-y-2.5">
            <Skeleton className="h-10 w-4/5 rounded-xl sm:h-11" />
            <Skeleton className="h-4 w-full rounded-full" />
            <Skeleton className="h-4 w-2/3 rounded-full" />
          </div>
        </div>

        <div className="space-y-4">
          {variant !== "change-password" ? (
            <>
              <Skeleton className="h-12 w-full rounded-xl" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-px flex-1 rounded-full" />
                <Skeleton className="h-3 w-28 rounded-full" />
                <Skeleton className="h-px flex-1 rounded-full" />
              </div>
            </>
          ) : null}

          {Array.from(
            { length: fields || (variant === "login" ? 2 : 0) },
            (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-24 rounded-full" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ),
          )}

          {variant === "register" ? (
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-5 w-28 rounded-full" />
              <Skeleton className="h-5 w-32 rounded-full" />
              <Skeleton className="h-5 w-28 rounded-full" />
            </div>
          ) : null}

          {variant === "change-password" ? (
            <div className="space-y-2.5 rounded-xl bg-clay/10 p-4">
              <Skeleton className="h-3 w-32 rounded-full" />
              <Skeleton className="h-3 w-full rounded-full" />
              <Skeleton className="h-3 w-5/6 rounded-full" />
            </div>
          ) : null}

          <Skeleton className="h-12 w-full rounded-xl" />
        </div>

        <div className="border-t border-border/70 pt-5">
          <Skeleton className="h-4 w-1/2 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Shell-aware placeholder shown while the session/role resolves for private
 * workspaces: sidebar rail + topbar + content block, so the dashboard shell
 * does not pop in late.
 */
export function AppShellSkeleton() {
  return (
    <SkeletonRegion label="Loading your workspace…" className="min-h-svh bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col border-r border-sidebar-border bg-sidebar md:flex lg:w-[264px]">
        <div className="flex h-16 items-center justify-center border-b border-sidebar-border px-4 lg:justify-start lg:px-5">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="ml-2.5 hidden h-5 w-24 rounded-lg lg:block" />
        </div>
        <div className="hidden space-y-2 px-5 pt-5 lg:block">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-3 w-4/5 rounded-full" />
        </div>
        <div className="flex flex-1 flex-col gap-2 px-4 py-5">
          <Skeleton className="mb-1 h-3 w-16 rounded-full" />
          {Array.from({ length: 7 }, (_, index) => (
            <div
              key={index}
              className="flex h-11 items-center justify-center gap-3 rounded-full px-2 lg:justify-start lg:px-3"
            >
              <Skeleton className="size-5 shrink-0 rounded-full" />
              <Skeleton className="hidden h-4 flex-1 rounded-full lg:block" />
            </div>
          ))}
        </div>
      </aside>

      <div className="flex min-h-svh flex-col md:pl-[76px] lg:pl-[264px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/70 bg-background/85 px-3 backdrop-blur-md sm:px-5 lg:px-8">
          <Skeleton className="size-10 rounded-full md:hidden" />
          <Skeleton className="hidden h-4 w-40 rounded-full md:block" />
          <div className="ml-auto flex items-center gap-2">
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
            <Skeleton className="size-10 rounded-full" />
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="space-y-6">
            <PageHeaderSkeleton actions={1} />
            <StatGridSkeleton count={6} />
            <div className="grid gap-5 lg:grid-cols-3">
              <InfoCardSkeleton lines={5} className="lg:col-span-2" />
              <InfoCardSkeleton lines={5} />
            </div>
          </div>
        </main>
      </div>
    </SkeletonRegion>
  );
}

/** Minimal branded fallback for the root `loading.tsx` boundary. */
export function RootFallbackSkeleton() {
  return (
    <SkeletonRegion
      label="Loading Bin Smart…"
      className="flex min-h-svh items-center justify-center bg-background px-4 py-12"
    >
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center gap-3">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/3 rounded-full" />
            <Skeleton className="h-3 w-1/2 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-2/3 rounded-full" />
      </div>
    </SkeletonRegion>
  );
}
