import { Skeleton } from "@/components/ui/skeleton";

/**
 * Route-level skeleton used by App Router `loading.tsx` boundaries while a
 * page's server payload or initial chunk resolves. Purely presentational and
 * announced once through a polite status region; the skeleton shapes are
 * hidden from assistive tech.
 */
export function RouteLoading({
  label = "Loading page…",
  variant = "dashboard",
}: {
  label?: string;
  variant?: "dashboard" | "public" | "compact";
}) {
  if (variant === "compact") {
    return (
      <div role="status" aria-live="polite" className="mx-auto w-full max-w-md">
        <span className="sr-only">{label}</span>
        <div aria-hidden="true" className="space-y-5">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-24 rounded-full" />
            <Skeleton className="h-9 w-3/4 rounded-xl" />
            <Skeleton className="h-4 w-full rounded-full" />
          </div>
          <Skeleton className="h-11 w-full rounded-full" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    );
  }

  if (variant === "public") {
    return (
      <div role="status" aria-live="polite" className="mx-auto w-full max-w-7xl">
        <span className="sr-only">{label}</span>
        <div aria-hidden="true" className="space-y-6">
          <Skeleton className="h-4 w-32 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-12 w-4/5 max-w-2xl rounded-2xl" />
            <Skeleton className="h-5 w-full max-w-xl rounded-full" />
            <Skeleton className="h-5 w-2/3 max-w-md rounded-full" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-56 rounded-[2rem]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div role="status" aria-live="polite" className="w-full">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-9 w-64 max-w-full rounded-xl" />
          <Skeleton className="h-4 w-full max-w-md rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </div>
  );
}
