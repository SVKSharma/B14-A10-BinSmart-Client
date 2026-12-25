"use client";

import type { FormEvent, ReactNode } from "react";
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Called when the user submits the search form (Enter / button). */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
}

/**
 * Controlled dashboard search field. Pair with `useDebouncedValue` in the page
 * for pause-before-filter/search behaviour; external resets ("Clear filters")
 * update the input immediately, and Enter submits without waiting.
 */
export function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Search…",
  label = "Search",
  disabled = false,
  className,
  id,
}: SearchInputProps) {
  const generatedId = id ?? "dashboard-search";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.(value);
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative flex w-full min-w-0 items-center sm:max-w-sm", className)}
    >
      <Label htmlFor={generatedId} className="sr-only">
        {label}
      </Label>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
      />
      <Input
        id={generatedId}
        type="search"
        inputMode="search"
        autoComplete="off"
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="peer pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label="Clear search"
        disabled={disabled}
        onClick={() => onChange("")}
        className={cn(
          "absolute right-1.5",
          value.length === 0 && "hidden",
        )}
      >
        <XIcon aria-hidden="true" />
      </Button>
    </form>
  );
}

interface FilterBarProps {
  children: ReactNode;
  /** Optional result count / active summary shown on the left. */
  summary?: ReactNode;
  /** Optional trailing actions (e.g. Clear all, Export). */
  actions?: ReactNode;
  className?: string;
}

/**
 * Horizontal toolbar for search + filters + active summary. Wraps on mobile
 * without causing page-level overflow.
 */
export function FilterBar({ children, summary, actions, className }: FilterBarProps) {
  return (
    <div
      data-slot="filter-bar"
      className={cn(
        "flex flex-col gap-3 rounded-2xl bg-card p-3 ring-1 ring-foreground/10 sm:flex-row sm:flex-wrap sm:items-center",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{children}</div>
      {summary || actions ? (
        <div className="flex shrink-0 items-center gap-2">
          {summary ? (
            <span className="metric text-xs text-muted-foreground">{summary}</span>
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/** Small labelled filter shell used inside FilterBar for selects/inputs. */
export function FilterControl({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <SlidersHorizontalIcon aria-hidden="true" className="size-3.5" />
        {label}
      </span>
      {children}
    </div>
  );
}
