import { AuthCardSkeleton, SkeletonRegion } from "@/components/skeletons/primitives";

export default function AuthLoading() {
  return (
    <SkeletonRegion label="Loading…">
      <AuthCardSkeleton variant="login" />
    </SkeletonRegion>
  );
}
