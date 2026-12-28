import { RouteLoading } from "@/components/errors/route-loading";

export default function PublicLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <RouteLoading label="Loading page…" variant="public" />
    </div>
  );
}
