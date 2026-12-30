import { Skeleton } from "@/components/ui/skeleton";
import {
  AuthCardSkeleton,
  CardGridSkeleton,
  ChartSkeleton,
  ChatSkeleton,
  DataTableSkeleton,
  DetailHeaderSkeleton,
  FilterBarSkeleton,
  FormCardSkeleton,
  InfoCardSkeleton,
  ListRowsSkeleton,
  PageHeaderSkeleton,
  ProfileSkeleton,
  ResultCardSkeleton,
  SkeletonRegion,
  StatGridSkeleton,
  TimelineSkeleton,
} from "@/components/skeletons/primitives";

/* -------------------------------------------------------------------------- */
/* Auth                                                                        */
/* -------------------------------------------------------------------------- */

export function LoginPageSkeleton() {
  return (
    <SkeletonRegion label="Loading sign in…">
      <AuthCardSkeleton variant="login" />
    </SkeletonRegion>
  );
}

export function RegisterPageSkeleton() {
  return (
    <SkeletonRegion label="Loading account creation…">
      <AuthCardSkeleton variant="register" />
    </SkeletonRegion>
  );
}

export function CompleteProfilePageSkeleton() {
  return (
    <SkeletonRegion label="Loading profile setup…">
      <AuthCardSkeleton variant="complete-profile" />
    </SkeletonRegion>
  );
}

export function ChangePasswordPageSkeleton() {
  return (
    <SkeletonRegion label="Loading password form…">
      <AuthCardSkeleton variant="change-password" />
    </SkeletonRegion>
  );
}

export function AuthContinuePageSkeleton() {
  return (
    <SkeletonRegion label="Finishing sign-in…">
      <AuthCardSkeleton variant="continue" />
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------------------- */
/* Public                                                                      */
/* -------------------------------------------------------------------------- */

export function HomePageSkeleton() {
  return (
    <SkeletonRegion label="Loading Bin Smart…">
      <div className="space-y-16 py-10 sm:space-y-20 sm:py-14">
        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <Skeleton className="h-4 w-40 rounded-full" />
              <Skeleton className="h-14 w-full max-w-xl rounded-2xl sm:h-16" />
              <Skeleton className="h-14 w-4/5 max-w-lg rounded-2xl sm:h-16" />
              <div className="space-y-2.5 pt-1">
                <Skeleton className="h-4 w-full max-w-lg rounded-full" />
                <Skeleton className="h-4 w-2/3 max-w-md rounded-full" />
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Skeleton className="h-12 w-40 rounded-full" />
                <Skeleton className="h-12 w-32 rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="aspect-square w-full rounded-[2.5rem]" />
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap gap-2.5">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton
                key={index}
                className="h-11 rounded-full"
                style={{ width: `${104 + (index % 3) * 24}px` }}
              />
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="h-10 w-72 max-w-full rounded-xl" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="rounded-[2rem] bg-card p-5 ring-1 ring-foreground/10"
              >
                <Skeleton className="h-4 w-20 rounded-full" />
                <Skeleton className="mt-5 h-10 w-28 rounded-xl" />
                <Skeleton className="mt-3 h-3 w-full rounded-full" />
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="h-10 w-80 max-w-full rounded-xl" />
          </div>
          <CardGridSkeleton count={6} variant="category" className="mt-8" />
        </section>
      </div>
    </SkeletonRegion>
  );
}

export function PublicArticlePageSkeleton() {
  return (
    <SkeletonRegion label="Loading page…">
      <div className="mx-auto w-full max-w-7xl space-y-10 px-5 py-10 sm:px-8 sm:py-14">
        <div className="max-w-3xl space-y-3">
          <Skeleton className="h-3 w-28 rounded-full" />
          <Skeleton className="h-12 w-full max-w-2xl rounded-2xl sm:h-14" />
          <Skeleton className="h-12 w-3/5 max-w-xl rounded-2xl sm:h-14" />
          <div className="space-y-2.5 pt-2">
            <Skeleton className="h-4 w-full max-w-xl rounded-full" />
            <Skeleton className="h-4 w-3/4 max-w-md rounded-full" />
          </div>
        </div>
        <div className="space-y-6 rounded-[2.5rem] bg-card p-6 ring-1 ring-foreground/10 sm:p-10">
          {[0, 1, 2].map((block) => (
            <div key={block} className="space-y-3">
              <Skeleton className="h-6 w-56 max-w-full rounded-lg" />
              <Skeleton className="h-4 w-full rounded-full" />
              <Skeleton className="h-4 w-11/12 rounded-full" />
              <Skeleton className="h-4 w-3/4 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function ServicesPageSkeleton() {
  return (
    <SkeletonRegion label="Loading services…">
      <div className="space-y-14 py-10 sm:space-y-16 sm:py-14">
        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="max-w-2xl space-y-3 lg:col-span-7">
              <Skeleton className="h-3 w-32 rounded-full" />
              <Skeleton className="h-12 w-full max-w-xl rounded-2xl sm:h-14" />
              <Skeleton className="h-12 w-3/5 max-w-lg rounded-2xl sm:h-14" />
              <div className="space-y-2.5 pt-2">
                <Skeleton className="h-4 w-full max-w-lg rounded-full" />
                <Skeleton className="h-4 w-2/3 max-w-md rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-44 w-full rounded-[2rem]" />
            </div>
          </div>
        </section>
        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="h-10 w-72 max-w-full rounded-xl" />
          </div>
          <CardGridSkeleton count={6} variant="service" className="mt-8" />
        </section>
      </div>
    </SkeletonRegion>
  );
}

export function WasteCategoriesPageSkeleton() {
  return (
    <SkeletonRegion label="Loading waste categories…">
      <div className="space-y-12 py-10 sm:space-y-14 sm:py-14">
        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="max-w-2xl space-y-3 lg:col-span-7">
              <Skeleton className="h-3 w-32 rounded-full" />
              <Skeleton className="h-12 w-full max-w-xl rounded-2xl sm:h-14" />
              <Skeleton className="h-12 w-3/5 max-w-lg rounded-2xl sm:h-14" />
              <div className="space-y-2.5 pt-2">
                <Skeleton className="h-4 w-full max-w-lg rounded-full" />
                <Skeleton className="h-4 w-2/3 max-w-md rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-5">
              <Skeleton className="h-56 w-full rounded-[2.5rem]" />
            </div>
          </div>
        </section>
        <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
          <div className="rounded-[2.5rem] bg-card p-5 ring-1 ring-foreground/10 sm:p-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2.5">
                <Skeleton className="h-3 w-28 rounded-full" />
                <Skeleton className="h-9 w-72 max-w-full rounded-xl" />
                <Skeleton className="h-4 w-80 max-w-full rounded-full" />
              </div>
              <div className="w-full space-y-2 lg:max-w-sm">
                <Skeleton className="h-3 w-20 rounded-full" />
                <Skeleton className="h-12 w-full rounded-2xl" />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton
                  key={index}
                  className="h-10 rounded-full"
                  style={{ width: `${88 + (index % 3) * 20}px` }}
                />
              ))}
            </div>
            <div className="mt-7">
              <CardGridSkeleton count={9} variant="category" />
            </div>
          </div>
        </section>
      </div>
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------------------- */
/* Customer                                                                    */
/* -------------------------------------------------------------------------- */

function ProgressRowsSkeleton({ rows = 9 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-3.5 w-28 rounded-full" />
            <Skeleton className="h-3.5 w-10 rounded-full" />
          </div>
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function CustomerDashboardPageSkeleton() {
  return (
    <SkeletonRegion label="Loading your dashboard…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <StatGridSkeleton count={6} />
      <div className="grid gap-5 lg:grid-cols-3">
        <InfoCardSkeleton title className="lg:col-span-2">
          <ListRowsSkeleton rows={5} />
        </InfoCardSkeleton>
        <InfoCardSkeleton title>
          <ProgressRowsSkeleton rows={9} />
        </InfoCardSkeleton>
      </div>
    </SkeletonRegion>
  );
}

export function PickupWizardPageSkeleton() {
  return (
    <SkeletonRegion label="Loading pickup request form…" className="space-y-6">
      <PageHeaderSkeleton actions={0} />
      <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
        <div className="flex items-center gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="flex flex-1 items-center gap-2">
              <div className="flex flex-1 items-center gap-2.5">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <Skeleton className="hidden h-3 w-20 rounded-full sm:block" />
              </div>
              {index < 4 ? (
                <Skeleton className="h-px flex-1 rounded-full" />
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <FormCardSkeleton fields={0}>
            <div className="mt-5 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="space-y-3 rounded-2xl bg-muted/30 p-4 ring-1 ring-foreground/5"
                  >
                    <Skeleton className="size-10 rounded-xl" />
                    <Skeleton className="h-4 w-3/4 rounded-full" />
                    <Skeleton className="h-3 w-full rounded-full" />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24 rounded-full" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-8 w-24 rounded-full" />
                <Skeleton className="h-8 w-20 rounded-full" />
                <Skeleton className="h-8 w-28 rounded-full" />
              </div>
            </div>
          </FormCardSkeleton>
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-11 w-28 rounded-full" />
            <Skeleton className="h-11 w-32 rounded-full" />
          </div>
        </div>
        <div className="space-y-4">
          <InfoCardSkeleton title>
            <div className="space-y-4">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center justify-between gap-3">
                  <Skeleton className="h-3.5 w-32 rounded-full" />
                  <Skeleton className="h-3.5 w-16 rounded-full" />
                </div>
              ))}
              <div className="border-t border-border/70 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <Skeleton className="h-5 w-24 rounded-lg" />
                  <Skeleton className="h-7 w-24 rounded-lg" />
                </div>
              </div>
            </div>
          </InfoCardSkeleton>
          <InfoCardSkeleton lines={3} />
        </div>
      </div>
    </SkeletonRegion>
  );
}

export function RequestListPageSkeleton() {
  return (
    <SkeletonRegion label="Loading requests…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <FilterBarSkeleton selects={2} sort refresh />
      <DataTableSkeleton rows={8} columns={7} />
    </SkeletonRegion>
  );
}

export function RequestDetailPageSkeleton() {
  return (
    <SkeletonRegion label="Loading request details…" className="space-y-6">
      <DetailHeaderSkeleton actions={2} />
      <InfoCardSkeleton title={false}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="size-12 rounded-2xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-36 rounded-lg" />
              <Skeleton className="h-3 w-48 rounded-full" />
            </div>
          </div>
          <div className="flex flex-wrap gap-6">
            {[0, 1, 2].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-2.5 w-16 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </InfoCardSkeleton>
      <div className="grid gap-5 lg:grid-cols-2">
        <InfoCardSkeleton lines={4} />
        <InfoCardSkeleton lines={4} />
        <InfoCardSkeleton lines={3} />
        <InfoCardSkeleton lines={3} />
      </div>
      <InfoCardSkeleton title>
        <DataTableSkeleton rows={5} columns={5} mobileCards={false} className="space-y-0" />
      </InfoCardSkeleton>
      <div className="grid gap-5 lg:grid-cols-2">
        <InfoCardSkeleton title>
          <TimelineSkeleton rows={5} />
        </InfoCardSkeleton>
        <InfoCardSkeleton lines={4} />
      </div>
    </SkeletonRegion>
  );
}

export function PaymentsPageSkeleton() {
  return (
    <SkeletonRegion label="Loading payments…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <FilterBarSkeleton selects={1} refresh />
      <DataTableSkeleton rows={6} columns={6} />
    </SkeletonRegion>
  );
}

export function PaymentResultPageSkeleton() {
  return (
    <SkeletonRegion label="Loading payment result…" className="space-y-6">
      <PageHeaderSkeleton actions={0} />
      <ResultCardSkeleton />
    </SkeletonRegion>
  );
}

export function AssistantPageSkeleton() {
  return (
    <SkeletonRegion label="Loading recycling assistant…">
      <ChatSkeleton />
    </SkeletonRegion>
  );
}

export function ProfilePageSkeleton() {
  return (
    <SkeletonRegion label="Loading your profile…">
      <ProfileSkeleton />
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------------------- */
/* Operator                                                                    */
/* -------------------------------------------------------------------------- */

export function OperatorDashboardPageSkeleton() {
  return (
    <SkeletonRegion label="Loading your operator dashboard…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <StatGridSkeleton count={6} />
      <ChartSkeleton variant="bar" />
      <div className="grid gap-5 lg:grid-cols-2">
        <InfoCardSkeleton title>
          <ProgressRowsSkeleton rows={9} />
        </InfoCardSkeleton>
        <ChartSkeleton variant="horizontal" />
      </div>
    </SkeletonRegion>
  );
}

export function RecyclingListPageSkeleton() {
  return (
    <SkeletonRegion label="Loading recycling desk…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <FilterBarSkeleton selects={1} refresh />
      <DataTableSkeleton rows={6} columns={5} />
    </SkeletonRegion>
  );
}

export function RecyclingDetailPageSkeleton() {
  return (
    <SkeletonRegion label="Loading recycling details…" className="space-y-6">
      <DetailHeaderSkeleton actions={2} />
      <StatGridSkeleton count={3} className="sm:grid-cols-3 xl:grid-cols-3" />
      <FormCardSkeleton fields={0}>
        <div className="mt-5 space-y-4">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="space-y-4 rounded-2xl bg-muted/30 p-4 ring-1 ring-foreground/5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32 rounded-full" />
                    <Skeleton className="h-3 w-24 rounded-full" />
                  </div>
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          ))}
        </div>
      </FormCardSkeleton>
      <div className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <Skeleton className="h-11 w-36 shrink-0 rounded-full" />
      </div>
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------------------- */
/* Admin                                                                       */
/* -------------------------------------------------------------------------- */

export function AdminDashboardPageSkeleton() {
  return (
    <SkeletonRegion label="Loading the admin workspace…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <StatGridSkeleton count={9} className="sm:grid-cols-2 lg:grid-cols-3" />
      <div className="grid gap-5 lg:grid-cols-2">
        <ChartSkeleton variant="bar" />
        <ChartSkeleton variant="line" />
        <ChartSkeleton variant="donut" />
        <ChartSkeleton variant="donut" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <InfoCardSkeleton title>
          <DataTableSkeleton rows={6} columns={4} mobileCards={false} className="space-y-0" />
        </InfoCardSkeleton>
        <InfoCardSkeleton title>
          <DataTableSkeleton rows={5} columns={4} mobileCards={false} className="space-y-0" />
        </InfoCardSkeleton>
      </div>
    </SkeletonRegion>
  );
}

export function OperatorsListPageSkeleton() {
  return (
    <SkeletonRegion label="Loading operators…" className="space-y-6">
      <PageHeaderSkeleton actions={2} />
      <StatGridSkeleton count={3} className="sm:grid-cols-3 xl:grid-cols-3" />
      <FilterBarSkeleton selects={2} sort refresh />
      <DataTableSkeleton rows={6} columns={7} />
    </SkeletonRegion>
  );
}

export function OperatorDetailPageSkeleton() {
  return (
    <SkeletonRegion label="Loading operator profile…" className="space-y-6">
      <DetailHeaderSkeleton actions={1} />
      <InfoCardSkeleton title={false}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Skeleton className="size-16 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <Skeleton className="h-6 w-48 max-w-full rounded-lg" />
            <Skeleton className="h-4 w-64 max-w-full rounded-full" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
        </div>
      </InfoCardSkeleton>
      <StatGridSkeleton count={7} className="sm:grid-cols-2 xl:grid-cols-4" />
      <InfoCardSkeleton title>
        <DataTableSkeleton rows={5} columns={4} mobileCards={false} className="space-y-0" />
      </InfoCardSkeleton>
    </SkeletonRegion>
  );
}

export function CategoriesListPageSkeleton() {
  return (
    <SkeletonRegion label="Loading categories…" className="space-y-6">
      <PageHeaderSkeleton actions={2} />
      <StatGridSkeleton count={3} className="sm:grid-cols-3 xl:grid-cols-3" />
      <FilterBarSkeleton selects={2} sort refresh />
      <DataTableSkeleton rows={7} columns={6} />
    </SkeletonRegion>
  );
}

export function LocationsListPageSkeleton() {
  return (
    <SkeletonRegion label="Loading service areas…" className="space-y-6">
      <PageHeaderSkeleton actions={2} />
      <StatGridSkeleton count={3} className="sm:grid-cols-3 xl:grid-cols-3" />
      <FilterBarSkeleton selects={2} sort refresh />
      <DataTableSkeleton rows={7} columns={5} />
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared                                                                      */
/* -------------------------------------------------------------------------- */

export function NotificationsPageSkeleton() {
  return (
    <SkeletonRegion label="Loading notifications…" className="space-y-6">
      <PageHeaderSkeleton actions={1} />
      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="h-10 rounded-full"
            style={{ width: `${84 + index * 12}px` }}
          />
        ))}
      </div>
      <InfoCardSkeleton title={false}>
        <ul className="space-y-1">
          {Array.from({ length: 8 }, (_, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-xl px-1 py-3"
            >
              <Skeleton className="mt-1.5 size-2 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-3 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-2/3 rounded-full" />
                <Skeleton className="h-3 w-full max-w-md rounded-full" />
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <Skeleton className="h-3 w-36 rounded-full" />
          <div className="flex items-center gap-2">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="size-9 rounded-full" />
          </div>
        </div>
      </InfoCardSkeleton>
    </SkeletonRegion>
  );
}
