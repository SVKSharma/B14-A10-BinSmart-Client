"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AppleIcon,
  CircleAlertIcon,
  CupSodaIcon,
  CylinderIcon,
  PackageIcon,
  PlugZapIcon,
  ShirtIcon,
  WineIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { formatTakaFromPoisha } from "@/lib/format";
import type { PublicCategory } from "@/lib/public-types";

interface GuideItem {
  id: string;
  label: string;
  /** Matches a category `slug`; items stay hidden until that category is active. */
  slug: string;
  icon: LucideIcon;
  prep: readonly string[];
  keepOut: string;
}

const GUIDE_ITEMS: readonly GuideItem[] = [
  {
    id: "plastic-bottle",
    label: "Plastic bottle",
    slug: "plastic",
    icon: CupSodaIcon,
    prep: [
      "Empty and rinse out any drink or oil.",
      "Screw the cap back on so it stays with the bottle.",
      "Squash it flat to make room in your bag.",
    ],
    keepOut: "No greasy food wrappers, foil packets or mixed packaging.",
  },
  {
    id: "cardboard-box",
    label: "Cardboard box",
    slug: "paper",
    icon: PackageIcon,
    prep: [
      "Peel off tape, labels and bubble wrap.",
      "Flatten the box so it stacks neatly.",
      "Keep it dry until handover.",
    ],
    keepOut: "Keep out greasy food boxes and wet or mouldy paper.",
  },
  {
    id: "glass-jar",
    label: "Glass jar",
    slug: "glass",
    icon: WineIcon,
    prep: [
      "Empty and rinse the jar.",
      "Put metal lids with metal, not glass.",
      "Wrap chipped glass in paper before handover.",
    ],
    keepOut: "Never mix in mirrors, light bulbs or window panes.",
  },
  {
    id: "drink-can",
    label: "Drink can",
    slug: "metal",
    icon: CylinderIcon,
    prep: [
      "Empty and rinse the can.",
      "Crush it if you have space to save room.",
      "Keep it apart from loose batteries.",
    ],
    keepOut: "No aerosol cans, paint tins or electronic scrap.",
  },
  {
    id: "kitchen-scraps",
    label: "Kitchen scraps",
    slug: "organic",
    icon: AppleIcon,
    prep: [
      "Drain excess liquid from the container.",
      "Remove plastic wrap, stickers and packaging.",
      "Pass it on loose or wrapped in newspaper.",
    ],
    keepOut: "No plastic bags, wrappers, cooking oil or batteries.",
  },
  {
    id: "old-charger",
    label: "Old charger",
    slug: "e-waste",
    icon: PlugZapIcon,
    prep: [
      "Keep the cable and adapter dry.",
      "Remove any attached phone, battery or case.",
      "Hand it over separately from household bins.",
    ],
    keepOut: "Never mix e-waste with kitchen or paper waste.",
  },
  {
    id: "worn-shirt",
    label: "Worn cotton shirt",
    slug: "textile",
    icon: ShirtIcon,
    prep: [
      "Wash and dry the item before handover.",
      "Bag pairs of shoes together.",
      "Keep damp or oily rags out.",
    ],
    keepOut: "No wet textiles or heavily oil-stained rags.",
  },
];

function GuideEmptyState() {
  return (
    <div className="rounded-[2rem] border border-dashed border-border bg-card p-6 sm:p-8">
      <h3 className="font-display text-xl font-semibold tracking-[-0.025em]">
        No sorting notes for the active categories yet
      </h3>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Our field guide follows the categories open for collection. As soon as
        active materials are available, their sorting notes will appear here.
      </p>
    </div>
  );
}

/** Honest loading placeholder for the interactive guide. */
export function MaterialSortingGuideSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading material sorting guide"
      className="rounded-[2.5rem] bg-card p-4 ring-1 ring-foreground/10 sm:p-6 lg:p-8"
    >
      <div aria-hidden="true" className="grid gap-5 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-3 lg:col-span-5">
          <div className="h-5 w-40 rounded-full bg-muted" />
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-14 rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="flex h-full min-h-80 flex-col gap-4 rounded-[2rem] bg-muted/60 p-6">
            <div className="flex items-center gap-4">
              <div className="size-20 shrink-0 rounded-2xl bg-muted sm:size-24" />
              <div className="flex-1 space-y-2.5">
                <div className="h-3 w-24 rounded-full bg-muted" />
                <div className="h-7 w-2/3 rounded-full bg-muted" />
                <div className="h-3 w-40 rounded-full bg-muted" />
              </div>
            </div>
            <div className="h-4 w-full rounded-full bg-muted" />
            <div className="h-4 w-4/5 rounded-full bg-muted" />
            <div className="mt-auto grid gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div className="h-4 w-24 rounded-full bg-muted" />
                <div className="h-3.5 w-full rounded-full bg-muted" />
                <div className="h-3.5 w-5/6 rounded-full bg-muted" />
              </div>
              <div className="h-24 rounded-2xl bg-muted" />
            </div>
          </div>
        </div>
      </div>
      <span className="sr-only">Loading material sorting guide…</span>
    </div>
  );
}

/**
 * Extra Home section: an interactive Material Sorting Guide. Items are only
 * offered when their material is an active catalog category, and the result
 * reads the category's live name, rate, image and accepted examples from the
 * public API payload.
 */
export function MaterialSortingGuide({
  categories,
}: {
  categories: PublicCategory[];
}) {
  const categoryBySlug = new Map(
    categories.map((category) => [category.slug, category]),
  );
  const availableItems = GUIDE_ITEMS.filter((item) =>
    categoryBySlug.has(item.slug),
  );

  const [selectedId, setSelectedId] = useState(
    () => availableItems[0]?.id ?? "",
  );
  const selectedItem =
    availableItems.find((item) => item.id === selectedId) ??
    availableItems[0];
  const selectedCategory = selectedItem
    ? categoryBySlug.get(selectedItem.slug)
    : undefined;

  if (!selectedItem || !selectedCategory) {
    return <GuideEmptyState />;
  }

  const SelectedIcon = selectedItem.icon;
  const selectedPosition =
    availableItems.findIndex((item) => item.id === selectedItem.id) + 1;
  const shownExamples = selectedCategory.acceptedExamples.slice(0, 6);

  return (
    <div className="rounded-[2.5rem] bg-card p-4 text-card-foreground ring-1 ring-foreground/10 sm:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="metric rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-accent-foreground uppercase">
              Step 1
            </span>
            <h3 className="font-display text-xl leading-tight font-semibold tracking-[-0.025em] sm:text-2xl">
              What are you clearing out?
            </h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Pick a household item to see which active category takes it and
            how to prepare it for handover.
          </p>

          <div
            role="group"
            aria-label="Choose an item to sort"
            className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-1"
          >
            {availableItems.map((item) => {
              const Icon = item.icon;
              const active = item.id === selectedItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  data-guide-item={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={cn(
                    "flex min-h-14 w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border/80 bg-muted/35 text-foreground hover:border-primary/40 hover:bg-muted",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-xl",
                      active
                        ? "bg-primary-foreground/15 text-primary-foreground"
                        : "bg-card text-primary ring-1 ring-foreground/10",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      active ? "bg-primary-foreground" : "bg-border",
                    )}
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            The list follows active materials only, so you won&apos;t see a
            category that isn&apos;t open for collection yet.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div
            aria-live="polite"
            data-guide-result={selectedCategory.slug}
            className="relative flex h-full flex-col overflow-hidden rounded-[2rem] bg-[#F6F2E8] p-5 text-[#10231B] ring-1 ring-[#10231B]/10 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-14 size-44 rounded-full border-[20px] border-[#10231B]/5"
            />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-center gap-4">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-[#E8D9BE] ring-1 ring-[#10231B]/10 sm:size-24">
                  <Image
                    src={selectedCategory.image.url}
                    alt={`${selectedCategory.name} illustration`}
                    fill
                    unoptimized
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="metric text-[10px] font-medium tracking-[0.18em] text-[#10231B]/70 uppercase">
                    This belongs with
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
                    {selectedCategory.name}
                  </h3>
                  <p className="metric mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#10231B]/65">
                    <SelectedIcon aria-hidden="true" className="size-3.5" />
                    {selectedItem.label}
                    <span aria-hidden="true" className="text-[#10231B]/30">
                      ·
                    </span>
                    {formatTakaFromPoisha(selectedCategory.pricePerKgPoisha)} / kg
                  </p>
                </div>
              </div>
              <span className="metric shrink-0 rounded-full bg-[#C9F26B] px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-[#10231B] uppercase ring-1 ring-[#10231B]/10">
                Item {selectedPosition} of {availableItems.length}
              </span>
            </div>

            <p className="relative mt-5 text-sm leading-relaxed text-[#10231B]/70">
              {selectedCategory.description}
            </p>

            <div className="relative mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#155E43] uppercase">
                  Before handover
                </p>
                <ol className="mt-2.5 space-y-2.5">
                  {selectedItem.prep.map((step, index) => (
                    <li
                      key={step}
                      className="flex gap-2.5 text-sm leading-snug text-[#10231B]/85"
                    >
                      <span
                        aria-hidden="true"
                        className="metric flex size-5 shrink-0 items-center justify-center rounded-full bg-[#10231B] text-[10px] font-medium text-[#C9F26B]"
                      >
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl bg-[#E56B4A]/15 p-4 ring-1 ring-[#10231B]/10">
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#10231B] uppercase">
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="size-4 text-[#B54020]"
                    />
                    Keep out
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#10231B]/80">
                    {selectedItem.keepOut}
                  </p>
                </div>

                <div>
                  <p className="metric text-[10px] font-semibold tracking-[0.16em] text-[#10231B]/70 uppercase">
                    Accepted examples
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {shownExamples.map((example, index) => (
                      <li
                        key={`${example}-${index}`}
                        className="rounded-full bg-[#FFFDF7] px-2.5 py-1 text-xs text-[#10231B]/80 ring-1 ring-[#10231B]/10"
                      >
                        {example}
                      </li>
                    ))}
                    {selectedCategory.acceptedExamples.length >
                    shownExamples.length ? (
                      <li className="rounded-full px-2 py-1 text-xs text-[#10231B]/70">
                        +
                        {selectedCategory.acceptedExamples.length -
                          shownExamples.length}{" "}
                        more
                      </li>
                    ) : null}
                  </ul>
                </div>
              </div>
            </div>

            <p className="relative mt-6 border-t border-[#10231B]/10 pt-4 text-xs leading-relaxed text-[#10231B]/70">
              General guidance only — the collector&apos;s final check at
              handover decides what is accepted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
