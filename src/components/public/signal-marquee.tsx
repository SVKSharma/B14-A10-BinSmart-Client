"use client";

import Marquee from "react-fast-marquee";
import { RadioIcon, RecycleIcon } from "lucide-react";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
import { cn } from "cn";
import { formatTakaFromPoisha } from "@/lib/format";
import type { PublicArea, PublicCategory } from "@/lib/public-types";

interface SignalItem {
  key: string;
  label: string;
  kind: "category" | "area" | "note";
}

function buildItems(
  categories: PublicCategory[],
  areas: PublicArea[],
): SignalItem[] {
  const items: SignalItem[] = [];
  for (const category of categories) {
    items.push({
      key: `cat-${category.id}`,
      label: `${category.name} · ${formatTakaFromPoisha(category.pricePerKgPoisha)}/kg`,
      kind: "category",
    });
  }
  if (areas.length > 0) {
    const districts = new Set(areas.map((area) => area.city));
    items.push({
      key: "areas",
      label: `${areas.length} active pickup areas across ${districts.size} districts`,
      kind: "area",
    });
  }
  items.push(
    { key: "note-1", label: "Live rates from the active catalog", kind: "note" },
    { key: "note-2", label: "Verified weight at every pickup", kind: "note" },
    { key: "note-3", label: "Collected · Weighed · Recycled", kind: "note" },
  );
  return items;
}

function SignalRow({
  items,
  wrap = false,
}: {
  items: SignalItem[];
  wrap?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center",
        wrap
          ? "flex-wrap justify-center gap-y-2 px-5 py-0.5"
          : "shrink-0",
      )}
    >
      {items.map((item) => (
        <span
          key={item.key}
          className="inline-flex items-center gap-2.5 px-5 text-xs font-medium tracking-[0.14em] whitespace-nowrap text-[#F6F2E8]/85 uppercase sm:px-7"
        >
          {item.kind === "category" ? (
            <RecycleIcon
              aria-hidden="true"
              className="size-3.5 shrink-0 text-[#C9F26B]"
            />
          ) : (
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#C9F26B]"
            />
          )}
          <span>{item.label}</span>
        </span>
      ))}
    </div>
  );
}

export function SignalMarquee({
  categories,
  areas,
}: {
  categories: PublicCategory[];
  areas: PublicArea[];
}) {
  const reduceMotion = useHydratedReducedMotion();
  const items = buildItems(categories, areas);
  const accessibleSummary = items.map((item) => item.label).join(". ");

  return (
    <div className="relative overflow-hidden bg-[#10231B] py-3.5 text-[#F6F2E8]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#10231B] to-transparent sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#10231B] to-transparent sm:w-20"
      />
      <p className="sr-only">Live catalog ticker: {accessibleSummary}</p>

      <div className="sr-only">
        <RadioIcon aria-hidden="true" />
        Live catalog
      </div>

      {reduceMotion ? (
        <SignalRow items={items} wrap />
      ) : (
        <div aria-hidden="true">
          <Marquee
            direction="left"
            speed={34}
            autoFill
            pauseOnHover
            gradient={false}
          >
            <SignalRow items={items} />
          </Marquee>
        </div>
      )}
    </div>
  );
}
