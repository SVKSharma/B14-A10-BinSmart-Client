"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  /** Disable controls while a page request is in flight. */
  disabled?: boolean;
  className?: string;
}

function buildPageList(page: number, pages: number): Array<number | "ellipsis-start" | "ellipsis-end"> {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, i) => i + 1);
  }
  const items: Array<number | "ellipsis-start" | "ellipsis-end"> = [1];
  if (page > 3) items.push("ellipsis-start");
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  for (let p = start; p <= end; p += 1) items.push(p);
  if (page < pages - 2) items.push("ellipsis-end");
  items.push(pages);
  return items;
}

/**
 * Accessible pagination matching the API conventions (`page`, `pages`,
 * `total`, `limit`). Parent owns the state (usually synced to the URL query).
 */
export function Pagination({
  page,
  pages,
  total,
  limit,
  onPageChange,
  disabled = false,
  className,
}: PaginationProps) {
  const safePages = Math.max(1, pages);
  const safePage = Math.min(Math.max(1, page), safePages);
  const firstItem = total === 0 ? 0 : (safePage - 1) * limit + 1;
  const lastItem = Math.min(total, safePage * limit);
  const pageList = buildPageList(safePage, safePages);

  return (
    <nav
      data-slot="pagination"
      aria-label="Pagination"
      className={cn(
        "flex flex-col items-center justify-between gap-3 sm:flex-row",
        className,
      )}
    >
      <p className="metric text-xs text-muted-foreground" aria-live="polite">
        {total === 0 ? "No results" : `${firstItem}–${lastItem} of ${total}`}
      </p>
      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Previous page"
          disabled={disabled || safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          <ChevronLeftIcon aria-hidden="true" />
        </Button>

        {pageList.map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              type="button"
              variant={item === safePage ? "default" : "ghost"}
              size="icon-sm"
              aria-label={`Page ${item}`}
              aria-current={item === safePage ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(item)}
              className="metric"
            >
              {item}
            </Button>
          ) : (
            <span
              key={item}
              aria-hidden="true"
              className="px-1 text-sm text-muted-foreground"
            >
              …
            </span>
          ),
        )}

        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="Next page"
          disabled={disabled || safePage >= safePages}
          onClick={() => onPageChange(safePage + 1)}
        >
          <ChevronRightIcon aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}
