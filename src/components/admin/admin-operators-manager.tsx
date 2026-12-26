"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CircleAlertIcon,
  CircleCheckIcon,
  CircleOffIcon,
  EyeIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  SearchXIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import { formatCount, formatDhakaDate } from "@/lib/format";
import {
  ADMIN_OPERATOR_PAGE_LIMIT,
  ADMIN_OPERATOR_SORT_FIELDS,
  ADMIN_OPERATOR_SORT_OPTIONS,
  DEFAULT_ADMIN_OPERATORS_QUERY,
  adminOperatorsQueryToFilters,
  buildAdminOperatorsQueryString,
  operatorPhone,
  operatorSortOptionValue,
  parseAdminOperatorsQuery,
  parseOperatorSortOptionValue,
  type AdminOperator,
  type AdminOperatorDetail,
  type AdminOperatorSortField,
  type AdminOperatorStatusFilter,
  type AdminOperatorsQueryState,
} from "@/lib/admin-operators";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAdminOperatorsList } from "@/hooks/use-admin-operators";
import { queryKeys } from "@/lib/query-keys";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { Pagination } from "@/components/dashboard/pagination";
import {
  FilterBar,
  FilterControl,
  SearchInput,
} from "@/components/dashboard/search-filter";
import {
  DataTable,
  type DataTableColumn,
  type SortOrder,
} from "@/components/dashboard/data-table";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  OperatorPasswordBadge,
  OperatorStatusBadge,
} from "@/components/admin/operator-badges";
import { OperatorAvatar } from "@/components/admin/operator-avatar";
import {
  OperatorFormDialog,
  type OperatorFormMode,
} from "@/components/admin/operator-form-dialog";

const SORT_OPTION_LABELS: Record<string, string> = Object.fromEntries(
  ADMIN_OPERATOR_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const STATUS_OPTIONS: Array<{
  value: AdminOperatorStatusFilter;
  label: string;
  countKey: "all" | "active" | "inactive";
}> = [
  { value: "all", label: "All", countKey: "all" },
  { value: "active", label: "Active", countKey: "active" },
  { value: "inactive", label: "Inactive", countKey: "inactive" },
];

/**
 * Admin operator manager at `/admin/operators`.
 *
 * All list state (search, status, sort, page) lives in the URL query so
 * refresh, back/forward and shared links restore the same view. Search,
 * status, sorting and pagination run on the server; typing is debounced
 * locally. Create/edit share one form dialog with an admin-owned
 * `operator-profile` upload. The operator name and View action open the
 * `/admin/operators/[id]` detail page.
 */
export function AdminOperatorsManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseAdminOperatorsQuery(searchParams);
  const [searchState, setSearchState] = useState({
    input: query.q,
    syncedQ: query.q,
  });

  // Adjust the text field when the URL changes from outside the input
  // (back/forward, Clear filters) while keeping a trailing space the user is
  // still typing. Documented React pattern: adjust state during render.
  if (searchState.syncedQ !== query.q) {
    const keepInput = searchState.input.trim().slice(0, 100) === query.q;
    setSearchState({
      input: keepInput ? searchState.input : query.q,
      syncedQ: query.q,
    });
  }
  const searchInput = searchState.input;
  function setSearchInput(value: string) {
    setSearchState((current) => ({ ...current, input: value }));
  }
  const debouncedSearch = useDebouncedValue(searchInput, 350);

  const [formState, setFormState] = useState<{
    mode: OperatorFormMode;
    operator?: AdminOperator;
  } | null>(null);

  function navigate(patch: Partial<AdminOperatorsQueryState>) {
    const next: AdminOperatorsQueryState = { ...query, ...patch };
    const href = `${pathname}${buildAdminOperatorsQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: AdminOperatorsQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildAdminOperatorsQueryString(next)}`, {
        scroll: false,
      });
    });
    // Reacts only to the debounced text; `query` carries the latest URL state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useAdminOperatorsList(adminOperatorsQueryToFilters(query));

  if (!user) return null;

  const navConfig = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[navConfig.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: ADMIN_OPERATOR_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const counts = listQuery.data?.meta.counts ?? null;
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_ADMIN_OPERATORS_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_ADMIN_OPERATORS_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({ ...DEFAULT_ADMIN_OPERATORS_QUERY });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!(ADMIN_OPERATOR_SORT_FIELDS as readonly string[]).includes(sortBy)) {
      return;
    }
    navigate({
      sortBy: sortBy as AdminOperatorSortField,
      sortOrder,
      page: 1,
    });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseOperatorSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleOpenCreate() {
    setFormState({ mode: "create" });
  }

  function handleOpenEdit(operator: AdminOperator) {
    setFormState({ mode: "edit", operator });
  }

  function handleFormSaved(operator: AdminOperatorDetail, mode: OperatorFormMode) {
    if (mode === "create") {
      // Newest-first default list guarantees the new row is visible even if
      // the admin had a status/search filter active when they started.
      setSearchInput("");
      navigate({ ...DEFAULT_ADMIN_OPERATORS_QUERY });
      return;
    }
    // Keep the current view; refresh the detail cache if it is open later.
    queryClient.setQueryData(queryKeys.adminOperators.detail(operator.id), operator);
  }

  const columns: DataTableColumn<AdminOperator>[] = [
    {
      id: "name",
      header: "Operator",
      sortable: true,
      cell: (operator) => (
        <Link
          href={`/admin/operators/${operator.id}`}
          data-slot="operator-row-open"
          data-operator-id={operator.id}
          className="group/operator flex min-w-0 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <OperatorAvatar name={operator.name} image={operator.image} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground group-hover/operator:text-primary">
              {operator.name}
            </span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {operator.email}
            </span>
          </span>
        </Link>
      ),
    },
    {
      id: "phone",
      header: "Phone",
      cell: (operator) => (
        <span className="metric text-xs text-foreground/85">
          {operatorPhone(operator)}
        </span>
      ),
    },
    {
      id: "active",
      header: "Status",
      sortable: true,
      cell: (operator) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <OperatorStatusBadge active={operator.active} />
          {operator.mustChangePassword ? (
            <OperatorPasswordBadge mustChangePassword />
          ) : null}
        </span>
      ),
    },
    {
      id: "assignments",
      header: "Assignments",
      headerClassName: "text-right",
      className: "text-right",
      cell: (operator) => (
        <span className="metric inline-flex flex-col items-end gap-0.5 text-xs text-muted-foreground">
          <span className="text-sm font-medium text-foreground">
            {formatCount(operator.assignedRequests)} total
          </span>
          <span>
            {operator.activeAssignments > 0
              ? `${formatCount(operator.activeAssignments)} active`
              : "No active"}
          </span>
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Added",
      sortable: true,
      cell: (operator) => (
        <time
          dateTime={operator.createdAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(operator.createdAt)}
        </time>
      ),
    },
    {
      id: "updatedAt",
      header: "Updated",
      sortable: true,
      cell: (operator) => (
        <time
          dateTime={operator.updatedAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(operator.updatedAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      hideOnMobile: true,
      cell: (operator) => (
        <span className="inline-flex items-center justify-end gap-1">
          <Link
            href={`/admin/operators/${operator.id}`}
            aria-label={`View details for ${operator.name}`}
            data-slot="operator-row-view"
            data-operator-id={operator.id}
            className={cn(buttonVariants({ variant: "outline", size: "icon-sm" }))}
          >
            <EyeIcon aria-hidden="true" />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${operator.name}`}
            data-slot="operator-row-edit"
            data-operator-id={operator.id}
            onClick={() => handleOpenEdit(operator)}
          >
            <PencilIcon aria-hidden="true" />
          </Button>
        </span>
      ),
    },
  ];

  function renderMobileRow(operator: AdminOperator) {
    return (
      <div data-operator-card={operator.id} className="space-y-3">
        <div className="flex items-start gap-3">
          <OperatorAvatar
            name={operator.name}
            image={operator.image}
            className="size-12"
          />
          <div className="min-w-0 flex-1">
            <Link
              href={`/admin/operators/${operator.id}`}
              className="block truncate text-sm font-semibold text-foreground outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
            >
              {operator.name}
            </Link>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {operator.email}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <OperatorStatusBadge active={operator.active} />
              {operator.mustChangePassword ? (
                <OperatorPasswordBadge mustChangePassword />
              ) : null}
            </div>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-muted/45 px-3 py-2.5 text-xs">
          <div>
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="metric mt-0.5 text-foreground">
              {operatorPhone(operator)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Assignments</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatCount(operator.assignedRequests)} total ·{" "}
              {formatCount(operator.activeAssignments)} active
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Added</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(operator.createdAt)}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Updated</dt>
            <dd className="metric mt-0.5 text-foreground">
              {formatDhakaDate(operator.updatedAt)}
            </dd>
          </div>
        </dl>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/operators/${operator.id}`}
            aria-label={`View details for ${operator.name}`}
            data-slot="operator-card-view"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "flex-1",
            )}
          >
            <EyeIcon aria-hidden="true" />
            View details
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            aria-label={`Edit ${operator.name}`}
            data-slot="operator-card-edit"
            onClick={() => handleOpenEdit(operator)}
          >
            <PencilIcon aria-hidden="true" />
            Edit
          </Button>
        </div>
      </div>
    );
  }

  function handleRefresh() {
    // Newly created/deleted operators or assignments could have changed
    // elsewhere; invalidating refetches the active list and its summary counts.
    void queryClient.invalidateQueries({
      queryKey: queryKeys.adminOperators.all(),
    });
  }

  return (
    <div data-slot="admin-operators" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {navConfig.workspaceLabel}
          </span>
        }
        title="Operators, ready for every route."
        description="Create operator accounts, keep contact details and profile photos current, and review every request assigned to them. Operators linked to request history are deactivated, never deleted."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              className="h-10"
              data-slot="operator-refresh"
            >
              {!(listQuery.isFetching && !isNavigating) ? (
                <RefreshCwIcon aria-hidden="true" />
              ) : null}
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenCreate}
              className="h-10"
              data-slot="operator-new"
            >
              <PlusIcon aria-hidden="true" />
              New operator
            </Button>
          </>
        }
      />

      <div
        data-slot="operator-stats"
        className="grid gap-4 sm:grid-cols-3"
        aria-busy={initialLoading || undefined}
      >
        <StatCard
          label="Operator accounts"
          value={counts ? formatCount(counts.all) : "—"}
          hint="Admin-created operator accounts. Deleted ones are removed from the list."
          icon={<SlidersHorizontalIcon aria-hidden="true" />}
          tone="sky"
          loading={initialLoading}
        />
        <StatCard
          label="Active"
          value={counts ? formatCount(counts.active) : "—"}
          hint="Can sign in and be assigned new collection requests."
          icon={<CircleCheckIcon aria-hidden="true" />}
          tone="primary"
          loading={initialLoading}
        />
        <StatCard
          label="Inactive"
          value={counts ? formatCount(counts.inactive) : "—"}
          hint="Deactivated; sessions revoked and sign-in blocked."
          icon={<CircleOffIcon aria-hidden="true" />}
          tone="neutral"
          loading={initialLoading}
        />
      </div>

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="operator-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} operator${meta.total === 1 ? "" : "s"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading operators…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="operator-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="operator-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search name, email or phone…"
          label="Search operators"
          disabled={initialLoading}
        />

        <div
          role="group"
          aria-label="Filter operators by status"
          className="inline-flex rounded-full bg-muted p-1 ring-1 ring-foreground/10"
        >
          {STATUS_OPTIONS.map((option) => {
            const selected = query.status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                data-slot={`operator-filter-${option.value}`}
                disabled={initialLoading}
                onClick={() => {
                  if (option.value !== query.status) {
                    navigate({ status: option.value, page: 1 });
                  }
                }}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:opacity-60 motion-reduce:transition-none",
                  selected
                    ? "bg-card text-foreground shadow-sm ring-1 ring-foreground/10"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
                {counts ? (
                  <span className="metric text-xs text-muted-foreground">
                    {formatCount(counts[option.countKey])}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <FilterControl label="Sort">
          <Select
            value={operatorSortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort operators"
              data-slot="operator-sort"
              className="h-10 min-w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {ADMIN_OPERATOR_SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FilterControl>
      </FilterBar>

      {listQuery.isError && listQuery.data ? (
        <FormAlert tone="error">
          <span className="flex flex-wrap items-center justify-between gap-2">
            <span>
              We couldn&apos;t refresh the operators. Showing the last loaded
              results.
            </span>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void listQuery.refetch()}
            >
              Try again
            </Button>
          </span>
        </FormAlert>
      ) : null}

      <DataTable
        columns={columns}
        rows={items}
        rowKey={(operator) => operator.id}
        caption="Operator accounts, newest first unless sorted otherwise"
        loading={initialLoading}
        skeletonRows={5}
        refreshing={!initialLoading && refreshing && items.length > 0}
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        onSortChange={handleSortChange}
        renderMobileRow={renderMobileRow}
        empty={
          listQuery.isError && !listQuery.data ? (
            <EmptyState
              icon={
                <CircleAlertIcon
                  aria-hidden="true"
                  className="text-destructive"
                />
              }
              title="We couldn't load operators"
              description={getApiErrorMessage(
                listQuery.error,
                "Please check your connection and try again.",
              )}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void listQuery.refetch()}
                  loading={listQuery.isFetching}
                >
                  {!listQuery.isFetching ? (
                    <RotateCcwIcon aria-hidden="true" />
                  ) : null}
                  Try again
                </Button>
              }
            />
          ) : query.page > 1 && items.length === 0 ? (
            <EmptyState
              icon={<SearchXIcon aria-hidden="true" />}
              title="This page has no operators"
              description={`Your current view has ${formatCount(meta.total)} operator${meta.total === 1 ? "" : "s"} across fewer pages.`}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ page: 1 })}
                >
                  Go to the first page
                </Button>
              }
            />
          ) : hasActiveFilters ? (
            <EmptyState
              icon={<SearchXIcon aria-hidden="true" />}
              title="No operators match these filters"
              description="Try a different search term or status, or clear the filters to see every operator account."
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearFilters}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={<SlidersHorizontalIcon aria-hidden="true" />}
              title="No operator accounts yet"
              description="Create the first operator account so approved collections can be assigned, collected and completed."
              action={
                <Button type="button" onClick={handleOpenCreate}>
                  <PlusIcon aria-hidden="true" />
                  Add operator
                </Button>
              }
            />
          )
        }
        footer={
          items.length > 0 ? (
            <Pagination
              page={meta.page}
              pages={meta.pages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(page) => navigate({ page })}
              disabled={refreshing}
            />
          ) : null
        }
      />

      <OperatorFormDialog
        open={formState !== null}
        mode={formState?.mode ?? "create"}
        operator={formState?.operator}
        onClose={() => setFormState(null)}
        onSaved={handleFormSaved}
      />
    </div>
  );
}
