"use client";

import type { ReactNode } from "react";
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
} from "lucide-react";
import { cn } from "cn";
import { Skeleton } from "@/components/ui/skeleton";

export type SortOrder = "asc" | "desc";

export interface DataTableColumn<T> {
  /** Stable column id; also the `sortBy` key when `sortable` is set. */
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Right-align numeric columns and apply tabular numerals. */
  numeric?: boolean;
  className?: string;
  headerClassName?: string;
  /** Enable server-side sorting through `onSortChange`. */
  sortable?: boolean;
  /** Hide this column in the mobile card layout (e.g. redundant status). */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Accessible caption (visually hidden). */
  caption: string;
  loading?: boolean;
  /** Skeleton rows shown while `loading` is true. */
  skeletonRows?: number;
  /** Slot rendered instead of the body when there are no rows. */
  empty?: ReactNode;
  /** Optional custom mobile card renderer; falls back to label/value pairs. */
  renderMobileRow?: (row: T) => ReactNode;
  /** Current server sort (optional). */
  sortBy?: string;
  sortOrder?: SortOrder;
  onSortChange?: (sortBy: string, sortOrder: SortOrder) => void;
  /** Pagination / summary footer area. */
  footer?: ReactNode;
  /** Dim the table while a new page loads (keeps previous rows visible). */
  refreshing?: boolean;
  className?: string;
}

function sortAria(sortBy: string | undefined, sortOrder: SortOrder | undefined, id: string) {
  if (sortBy !== id) return "none" as const;
  return sortOrder === "asc" ? "ascending" : "descending";
}

/**
 * Shared server-driven data table. Desktop renders a semantic table inside a
 * horizontal-safe container; below `md` each row becomes a labelled card so
 * there is never page-level horizontal overflow. Use `toolbar` (FilterBar)
 * outside and pass `Pagination` through `footer`.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  loading = false,
  skeletonRows = 5,
  empty,
  renderMobileRow,
  sortBy,
  sortOrder = "desc",
  onSortChange,
  footer,
  refreshing = false,
  className,
}: DataTableProps<T>) {
  const showBody = !loading || rows.length > 0;

  function handleSort(column: DataTableColumn<T>) {
    if (!column.sortable || !onSortChange) return;
    const nextOrder: SortOrder =
      sortBy === column.id && sortOrder === "asc" ? "desc" : "asc";
    onSortChange(column.id, nextOrder);
  }

  return (
    <section
      data-slot="data-table"
      aria-busy={loading || refreshing || undefined}
      className={cn(
        "flex flex-col gap-4 rounded-2xl bg-card p-1.5 ring-1 ring-foreground/10 sm:p-2",
        className,
      )}
    >
      {/* Desktop / tablet table */}
      <div
        className={cn(
          "hidden overflow-x-auto rounded-xl md:block",
          refreshing && "opacity-60 transition-opacity motion-reduce:transition-none",
        )}
      >
        <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border bg-muted/50">
              {columns.map((column) => {
                const isSorted = sortBy === column.id;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={
                      column.sortable
                        ? sortAria(sortBy, sortOrder, column.id)
                        : undefined
                    }
                    className={cn(
                      "px-4 py-3 text-xs font-medium tracking-wide whitespace-nowrap text-muted-foreground uppercase first:rounded-tl-xl last:rounded-tr-xl",
                      column.numeric && "text-right",
                      column.headerClassName,
                    )}
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => handleSort(column)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-1 py-0.5 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
                          isSorted && "text-foreground",
                        )}
                      >
                        {column.header}
                        {isSorted ? (
                          sortOrder === "asc" ? (
                            <ArrowUpIcon aria-hidden="true" className="size-3.5" />
                          ) : (
                            <ArrowDownIcon aria-hidden="true" className="size-3.5" />
                          )
                        ) : (
                          <ArrowUpDownIcon
                            aria-hidden="true"
                            className="size-3.5 opacity-60"
                          />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading && rows.length === 0
              ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-border/70 last:border-0">
                    {columns.map((column) => (
                      <td key={column.id} className="px-4 py-3.5">
                        <Skeleton className="h-4 w-full max-w-36" />
                        <span className="sr-only">Loading row {rowIndex + 1}</span>
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={rowKey(row)}
                    className="border-b border-border/70 transition-colors last:border-0 hover:bg-muted/40"
                  >
                    {columns.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          "px-4 py-3.5 align-middle text-foreground",
                          column.numeric && "metric text-right whitespace-nowrap",
                          column.className,
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div
        className={cn(
          "space-y-2 md:hidden",
          refreshing && "opacity-60 transition-opacity motion-reduce:transition-none",
        )}
      >
        {loading && rows.length === 0
          ? Array.from({ length: skeletonRows }, (_, index) => (
              <div
                key={index}
                className="space-y-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
              >
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
                <span className="sr-only">Loading row {index + 1}</span>
              </div>
            ))
          : rows.map((row) => (
              <div
                key={rowKey(row)}
                className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
              >
                {renderMobileRow ? (
                  renderMobileRow(row)
                ) : (
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                    {columns
                      .filter((column) => !column.hideOnMobile)
                      .map((column) => (
                        <div key={column.id} className="contents">
                          <dt className="text-xs text-muted-foreground">{column.header}</dt>
                          <dd
                            className={cn(
                              "min-w-0 text-right text-foreground",
                              column.numeric && "metric",
                            )}
                          >
                            {column.cell(row)}
                          </dd>
                        </div>
                      ))}
                  </dl>
                )}
              </div>
            ))}
      </div>

      {!showBody && !empty ? (
        <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
          No records yet.
        </div>
      ) : null}

      {rows.length === 0 && !loading && empty ? <div className="p-1">{empty}</div> : null}

      {footer ? <div className="px-2 pt-1 pb-2">{footer}</div> : null}
    </section>
  );
}
