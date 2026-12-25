"use client";

import { useEffect, useState, useTransition } from "react";
import Image from "next/image";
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
  TagsIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { useAuth } from "@/providers/auth-provider";
import { ApiError, getApiErrorMessage } from "@/lib/api";
import { ACCENT_STYLES, getRoleNavConfig } from "@/lib/dashboard-nav";
import { formatCount, formatDhakaDate } from "@/lib/format";
import {
  ADMIN_CATEGORY_PAGE_LIMIT,
  ADMIN_CATEGORY_SORT_OPTIONS,
  DEFAULT_ADMIN_CATEGORIES_QUERY,
  adminCategoriesQueryToFilters,
  buildAdminCategoriesQueryString,
  parseAdminCategoriesQuery,
  parseSortOptionValue,
  sortOptionValue,
  type AdminCategory,
  type AdminCategorySortField,
  type AdminCategoriesQueryState,
  type AdminCategoryStatusFilter,
} from "@/lib/admin-categories";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  useAdminCategoriesList,
  useDeleteAdminCategory,
  useUpdateAdminCategory,
} from "@/hooks/use-admin-categories";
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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CategoryPrice,
  CategoryStatusBadge,
  CategoryUsageBadge,
} from "@/components/admin/category-badges";
import {
  CategoryFormDialog,
  type CategoryFormMode,
} from "@/components/admin/category-form-dialog";
import { CategoryDetailDialog } from "@/components/admin/category-detail-dialog";

const SORT_OPTION_LABELS: Record<string, string> = Object.fromEntries(
  ADMIN_CATEGORY_SORT_OPTIONS.map((option) => [option.value, option.label]),
);

const SERVER_SORT_FIELDS: readonly AdminCategorySortField[] = [
  "name",
  "pricePerKgPoisha",
  "active",
  "createdAt",
  "updatedAt",
];

const STATUS_OPTIONS: Array<{
  value: AdminCategoryStatusFilter;
  label: string;
  countKey: "all" | "active" | "inactive";
}> = [
  { value: "all", label: "All", countKey: "all" },
  { value: "active", label: "Active", countKey: "active" },
  { value: "inactive", label: "Inactive", countKey: "inactive" },
];

interface CategoryThumbProps {
  category: AdminCategory;
  className?: string;
}

/** Square-ish catalog thumbnail; local seed SVGs and ImgBB uploads both work. */
function CategoryThumb({ category, className }: CategoryThumbProps) {
  return (
    <span
      className={cn(
        "relative block size-12 shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10",
        className,
      )}
    >
      <Image
        src={category.image.url}
        alt=""
        fill
        unoptimized
        sizes="48px"
        className="object-cover"
      />
    </span>
  );
}

/**
 * Admin waste category manager at `/admin/categories`.
 *
 * All list state (search, status, sort, page) lives in the URL query so
 * refresh, back/forward and shared links restore the same view. Filter, sort
 * and pagination requests run on the server; typing is debounced locally.
 * Create/edit use one form dialog with a category-purpose image upload;
 * read-only details live in a second dialog with activate/deactivate and
 * guarded delete actions. In-use categories can only be deactivated.
 */
export function AdminCategoriesManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isNavigating, startNavigation] = useTransition();

  const query = parseAdminCategoriesQuery(searchParams);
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
    mode: CategoryFormMode;
    category?: AdminCategory;
  } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  function navigate(patch: Partial<AdminCategoriesQueryState>) {
    const next: AdminCategoriesQueryState = { ...query, ...patch };
    const href = `${pathname}${buildAdminCategoriesQueryString(next)}`;
    startNavigation(() => {
      router.replace(href, { scroll: false });
    });
  }

  // Debounced search writes to the URL once the user pauses; filter changes
  // always reset to page 1 (handled by the callers below).
  useEffect(() => {
    const trimmed = debouncedSearch.trim().slice(0, 100);
    if (trimmed === query.q) return;
    const next: AdminCategoriesQueryState = { ...query, q: trimmed, page: 1 };
    startNavigation(() => {
      router.replace(`${pathname}${buildAdminCategoriesQueryString(next)}`, {
        scroll: false,
      });
    });
    // Intentionally reacts only to the debounced text; `query` carries the
    // latest URL state when the debounce fires.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const listQuery = useAdminCategoriesList(adminCategoriesQueryToFilters(query));
  const updateMutation = useUpdateAdminCategory();
  const deleteMutation = useDeleteAdminCategory();

  if (!user) return null;

  const config = getRoleNavConfig(user.role);
  const accent = ACCENT_STYLES[config.accent];

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta ?? {
    page: query.page,
    limit: ADMIN_CATEGORY_PAGE_LIMIT,
    total: 0,
    pages: 1,
  };
  const counts = listQuery.data?.meta.counts ?? null;
  const initialLoading = listQuery.isPending && !listQuery.data;
  const refreshing = listQuery.isFetching || isNavigating;
  const hasActiveFilters =
    query.q.length > 0 ||
    query.status !== "all" ||
    query.sortBy !== DEFAULT_ADMIN_CATEGORIES_QUERY.sortBy ||
    query.sortOrder !== DEFAULT_ADMIN_CATEGORIES_QUERY.sortOrder;

  function handleClearFilters() {
    setSearchInput("");
    navigate({
      q: "",
      status: "all",
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
    });
  }

  function handleStatusChange(status: AdminCategoryStatusFilter) {
    if (status === query.status) return;
    navigate({ status, page: 1 });
  }

  function handleSortChange(sortBy: string, sortOrder: SortOrder) {
    if (!(SERVER_SORT_FIELDS as readonly string[]).includes(sortBy)) return;
    navigate({
      sortBy: sortBy as AdminCategorySortField,
      sortOrder,
      page: 1,
    });
  }

  function handleSortOptionChange(value: unknown) {
    const parsed = parseSortOptionValue(String(value ?? ""));
    if (!parsed) return;
    navigate({ sortBy: parsed.sortBy, sortOrder: parsed.sortOrder, page: 1 });
  }

  function handleRefresh() {
    void listQuery.refetch();
  }

  function handleOpenCreate() {
    setDetailId(null);
    setFormState({ mode: "create" });
  }

  function handleOpenEdit(category: AdminCategory) {
    setDetailId(null);
    setFormState({ mode: "edit", category });
  }

  function handleOpenDetails(category: AdminCategory) {
    setFormState(null);
    setDetailId(category.id);
  }

  function handleFormSaved(category: AdminCategory, mode: CategoryFormMode) {
    if (mode === "create") {
      // Newest-first default list guarantees the new row is visible even if
      // the admin had a status/search filter active when they started.
      setSearchInput("");
      navigate({
        q: "",
        status: "all",
        sortBy: "createdAt",
        sortOrder: "desc",
        page: 1,
      });
      return;
    }
    // Keep the current view; refresh the detail cache if it is open later.
    queryClient.setQueryData(queryKeys.adminCategories.detail(category.id), category);
  }

  async function handleSetActive(category: AdminCategory, active: boolean) {
    try {
      const updated = await updateMutation.mutateAsync({
        id: category.id,
        payload: { active },
      });
      toast.success(
        active
          ? `${updated.name} is now active and listed publicly.`
          : `${updated.name} was deactivated and hidden from new pickups.`,
      );
    } catch (caught) {
      toast.error(
        getApiErrorMessage(
          caught,
          "We couldn't change this category's status. Please try again.",
        ),
      );
      throw caught;
    }
  }

  async function handleDelete(category: AdminCategory) {
    try {
      await deleteMutation.mutateAsync(category.id);
      setDetailId(null);
      toast.success(`${category.name} was deleted.`);
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === "CATEGORY_IN_USE") {
        // Another admin/session started using it: refresh so the UI reflects
        // `inUse` and disables delete instead of retrying blindly.
        void queryClient.invalidateQueries({
          queryKey: queryKeys.adminCategories.all(),
        });
      }
      throw caught;
    }
  }

  const columns: DataTableColumn<AdminCategory>[] = [
    {
      id: "name",
      header: "Category",
      sortable: true,
      cell: (category) => (
        <button
          type="button"
          data-slot="category-row-open"
          data-category-slug={category.slug}
          onClick={() => handleOpenDetails(category)}
          className="group/category flex min-w-0 items-center gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          <CategoryThumb category={category} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-foreground group-hover/category:text-primary">
              {category.name}
            </span>
            <span className="metric mt-0.5 block truncate text-xs text-muted-foreground">
              /{category.slug}
            </span>
            <span className="mt-0.5 line-clamp-1 block max-w-72 text-xs text-muted-foreground">
              {category.description}
            </span>
          </span>
        </button>
      ),
    },
    {
      id: "active",
      header: "Status",
      sortable: true,
      cell: (category) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <CategoryStatusBadge active={category.active} />
          <CategoryUsageBadge inUse={category.inUse} />
        </span>
      ),
    },
    {
      id: "pricePerKgPoisha",
      header: "Price per kg",
      numeric: true,
      sortable: true,
      cell: (category) => <CategoryPrice poisha={category.pricePerKgPoisha} />,
    },
    {
      id: "createdAt",
      header: "Added",
      sortable: true,
      cell: (category) => (
        <time
          dateTime={category.createdAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(category.createdAt)}
        </time>
      ),
    },
    {
      id: "updatedAt",
      header: "Updated",
      sortable: true,
      cell: (category) => (
        <time
          dateTime={category.updatedAt}
          className="metric text-xs text-muted-foreground"
        >
          {formatDhakaDate(category.updatedAt)}
        </time>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      headerClassName: "text-right",
      className: "text-right",
      hideOnMobile: true,
      cell: (category) => (
        <span className="inline-flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`View details for ${category.name}`}
            data-slot="category-row-view"
            data-category-slug={category.slug}
            onClick={() => handleOpenDetails(category)}
          >
            <EyeIcon aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${category.name}`}
            data-slot="category-row-edit"
            data-category-slug={category.slug}
            onClick={() => handleOpenEdit(category)}
          >
            <PencilIcon aria-hidden="true" />
          </Button>
        </span>
      ),
    },
  ];

  function renderMobileRow(category: AdminCategory) {
    return (
      <div data-category-card={category.slug} className="space-y-3">
        <div className="flex items-start gap-3">
          <CategoryThumb category={category} className="size-14 rounded-2xl" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-foreground">
              {category.name}
            </p>
            <p className="metric mt-0.5 truncate text-xs text-muted-foreground">
              /{category.slug}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <CategoryStatusBadge active={category.active} />
              <CategoryUsageBadge inUse={category.inUse} />
            </div>
          </div>
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {category.description}
        </p>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/45 px-3 py-2">
          <CategoryPrice poisha={category.pricePerKgPoisha} />
          <time
            dateTime={category.updatedAt}
            className="metric text-[11px] text-muted-foreground"
          >
            {formatDhakaDate(category.updatedAt)}
          </time>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            aria-label={`View details for ${category.name}`}
            data-slot="category-card-view"
            onClick={() => handleOpenDetails(category)}
          >
            <EyeIcon aria-hidden="true" />
            View details
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="flex-1"
            aria-label={`Edit ${category.name}`}
            data-slot="category-card-edit"
            onClick={() => handleOpenEdit(category)}
          >
            <PencilIcon aria-hidden="true" />
            Edit
          </Button>
        </div>
      </div>
    );
  }

  const tableBody = (
    <DataTable
      columns={columns}
      rows={items}
      rowKey={(category) => category.id}
      caption="Waste categories, newest first unless sorted otherwise"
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
            icon={<CircleAlertIcon aria-hidden="true" className="text-destructive" />}
            title="We couldn't load waste categories"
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
                {!listQuery.isFetching ? <RotateCcwIcon aria-hidden="true" /> : null}
                Try again
              </Button>
            }
          />
        ) : query.page > 1 && items.length === 0 ? (
          <EmptyState
            icon={<SearchXIcon aria-hidden="true" />}
            title="This page has no categories"
            description={`Your current view has ${formatCount(meta.total)} categor${meta.total === 1 ? "y" : "ies"} across fewer pages.`}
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
            title="No categories match these filters"
            description="Try a different search term or status, or clear the filters to see the whole catalog."
            action={
              <Button type="button" variant="outline" onClick={handleClearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<TagsIcon aria-hidden="true" />}
            title="No waste categories yet"
            description="Add the first recyclable stream to publish it on the public website and make it available in pickup requests."
            action={
              <Button type="button" onClick={handleOpenCreate}>
                <PlusIcon aria-hidden="true" />
                Add category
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
  );

  return (
    <div data-slot="admin-categories" className="space-y-6">
      <PageHeader
        eyebrow={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", accent.railMarker)}
            />
            {config.workspaceLabel}
          </span>
        }
        title="Waste categories, kept in order."
        description="Create the recyclable streams customers can request, keep pricing and accepted examples current, and control what appears on the public website. Categories used in collection records are deactivated, never deleted."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              loading={listQuery.isFetching && !isNavigating}
              className="h-10"
              data-slot="category-refresh"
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
              data-slot="category-new"
            >
              <PlusIcon aria-hidden="true" />
              New category
            </Button>
          </>
        }
      />

      <div
        data-slot="category-stats"
        className="grid gap-4 sm:grid-cols-3"
        aria-busy={initialLoading || undefined}
      >
        <StatCard
          label="All categories"
          value={counts ? formatCount(counts.all) : "—"}
          hint="Live catalog records (deleted ones are removed from the list)."
          icon={<TagsIcon aria-hidden="true" />}
          tone="sky"
          loading={initialLoading}
        />
        <StatCard
          label="Active"
          value={counts ? formatCount(counts.active) : "—"}
          hint="Listed on the public website and offered in new pickup requests."
          icon={<CircleCheckIcon aria-hidden="true" />}
          tone="primary"
          loading={initialLoading}
        />
        <StatCard
          label="Inactive"
          value={counts ? formatCount(counts.inactive) : "—"}
          hint="Hidden publicly; existing requests keep their saved details."
          icon={<CircleOffIcon aria-hidden="true" />}
          tone="neutral"
          loading={initialLoading}
        />
      </div>

      <FilterBar
        summary={
          <span aria-live="polite" data-slot="category-summary">
            {listQuery.data
              ? `${formatCount(meta.total)} categor${meta.total === 1 ? "y" : "ies"}${hasActiveFilters ? " match your view" : ""}`
              : "Loading categories…"}
          </span>
        }
        actions={
          hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={handleClearFilters}
              data-slot="category-clear-filters"
            >
              <RotateCcwIcon aria-hidden="true" />
              Clear filters
            </Button>
          ) : null
        }
      >
        <SearchInput
          id="category-search"
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={(value) => {
            const trimmed = value.trim().slice(0, 100);
            setSearchInput(trimmed);
            if (trimmed !== query.q) navigate({ q: trimmed, page: 1 });
          }}
          placeholder="Search name, slug or description…"
          label="Search waste categories"
          disabled={initialLoading}
        />

        <div
          role="group"
          aria-label="Filter categories by status"
          className="inline-flex rounded-full bg-muted p-1 ring-1 ring-foreground/10"
        >
          {STATUS_OPTIONS.map((option) => {
            const selected = query.status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                data-slot={`category-filter-${option.value}`}
                disabled={initialLoading}
                onClick={() => handleStatusChange(option.value)}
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
            value={sortOptionValue(query.sortBy, query.sortOrder)}
            onValueChange={handleSortOptionChange}
            items={SORT_OPTION_LABELS}
            disabled={initialLoading}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort categories"
              data-slot="category-sort"
              className="h-10 min-w-44"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {ADMIN_CATEGORY_SORT_OPTIONS.map((option) => (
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
              We couldn&apos;t refresh the category list. Showing the last loaded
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

      {initialLoading ? (
        <div className="sr-only" role="status">
          <Skeleton className="h-4 w-32" />
          Loading waste categories…
        </div>
      ) : null}

      {tableBody}

      <CategoryFormDialog
        open={formState !== null}
        mode={formState?.mode ?? "create"}
        category={formState?.category}
        onClose={() => setFormState(null)}
        onSaved={handleFormSaved}
      />

      <CategoryDetailDialog
        categoryId={detailId}
        onClose={() => setDetailId(null)}
        onEdit={handleOpenEdit}
        onSetActive={handleSetActive}
        onDelete={handleDelete}
      />
    </div>
  );
}
