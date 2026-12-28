import { RouteLoading } from "@/components/errors/route-loading";

export default function Loading() {
  return (
    <div className="flex min-h-svh items-center justify-center px-4 py-12">
      <RouteLoading label="Loading Bin Smart…" variant="compact" />
    </div>
  );
}
