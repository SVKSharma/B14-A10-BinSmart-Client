"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import {
  AppleIcon,
  ArrowDownIcon,
  CircleAlertIcon,
  CupSodaIcon,
  CylinderIcon,
  PackageIcon,
  PlugZapIcon,
  ShirtIcon,
  WineIcon,
  type LucideIcon,
} from "lucide-react";
import {
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import { useHydratedReducedMotion } from "@/components/motion/use-hydrated-reduced-motion";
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
      "Keep it dry until pickup.",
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
      "Wrap chipped glass in paper before pickup.",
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
      "Wash and dry the item before pickup.",
      "Bag pairs of shoes together.",
      "Keep damp or oily rags out.",
    ],
    keepOut: "No wet textiles or heavily oil-stained rags.",
  },
];

interface DeckTheme {
  bg: string;
  text: string;
  subtle: string;
  accentBg: string;
  accentText: string;
  softBg: string;
  border: string;
  noteBg: string;
}

const DECK_THEMES: readonly DeckTheme[] = [
  {
    bg: "#FFFDF7",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.68)",
    accentBg: "#C9F26B",
    accentText: "#10231B",
    softBg: "rgba(16, 35, 27, 0.055)",
    border: "rgba(16, 35, 27, 0.12)",
    noteBg: "rgba(214, 196, 145, 0.28)",
  },
  {
    bg: "#C9F26B",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.7)",
    accentBg: "#10231B",
    accentText: "#C9F26B",
    softBg: "rgba(16, 35, 27, 0.075)",
    border: "rgba(16, 35, 27, 0.16)",
    noteBg: "rgba(255, 253, 247, 0.34)",
  },
  {
    bg: "#72C7D9",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.7)",
    accentBg: "#10231B",
    accentText: "#72C7D9",
    softBg: "rgba(16, 35, 27, 0.075)",
    border: "rgba(16, 35, 27, 0.16)",
    noteBg: "rgba(255, 253, 247, 0.32)",
  },
  {
    bg: "#E7F2CB",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.68)",
    accentBg: "#155E43",
    accentText: "#FFFDF7",
    softBg: "rgba(21, 94, 67, 0.08)",
    border: "rgba(16, 35, 27, 0.12)",
    noteBg: "rgba(21, 94, 67, 0.1)",
  },
  {
    bg: "#F3E8CF",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.68)",
    accentBg: "#155E43",
    accentText: "#FFFDF7",
    softBg: "rgba(16, 35, 27, 0.055)",
    border: "rgba(16, 35, 27, 0.12)",
    noteBg: "rgba(21, 94, 67, 0.1)",
  },
  {
    bg: "#D7EBDD",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.68)",
    accentBg: "#10231B",
    accentText: "#C9F26B",
    softBg: "rgba(16, 35, 27, 0.06)",
    border: "rgba(16, 35, 27, 0.12)",
    noteBg: "rgba(16, 35, 27, 0.08)",
  },
  {
    bg: "#D9EEF2",
    text: "#10231B",
    subtle: "rgba(16, 35, 27, 0.68)",
    accentBg: "#155E43",
    accentText: "#FFFDF7",
    softBg: "rgba(16, 35, 27, 0.06)",
    border: "rgba(16, 35, 27, 0.12)",
    noteBg: "rgba(21, 94, 67, 0.1)",
  },
];

function GuideEmptyState() {
  return (
    <div className="rounded-[2rem] border border-dashed border-border bg-card p-6 sm:p-8">
      <h3 className="font-display text-xl font-semibold tracking-[-0.025em]">
        No sorting notes for the active categories yet
      </h3>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed font-medium text-muted-foreground">
        Sorting notes follow the materials open for collection. They&apos;ll
        appear here as soon as a category is active.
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
      className="rounded-[2.5rem] bg-card p-4 ring-1 ring-foreground/10 sm:p-6 lg:p-7"
    >
      <div aria-hidden="true">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2.5">
            <div className="h-3.5 w-32 rounded-full bg-muted" />
            <div className="h-8 w-72 max-w-full rounded-2xl bg-muted" />
            <div className="h-3.5 w-80 max-w-full rounded-full bg-muted" />
          </div>
          <div className="h-9 w-36 rounded-full bg-muted" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {[82, 96, 76, 88, 98, 86, 104].map((width, index) => (
            <div
              key={index}
              className="h-9 rounded-full bg-muted"
              style={{ width }}
            />
          ))}
        </div>
        <div className="mt-6 space-y-4">
          {[0, 1].map((item) => (
            <div
              key={item}
              className="rounded-[2.25rem] bg-muted/55 p-5 ring-1 ring-foreground/10 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="h-7 w-32 rounded-full bg-muted" />
                <div className="size-12 rounded-2xl bg-muted" />
              </div>
              <div className="mt-5 grid gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  <div className="h-3.5 w-20 rounded-full bg-muted" />
                  <div className="h-9 w-2/3 rounded-2xl bg-muted" />
                  <div className="h-20 w-full rounded-2xl bg-muted" />
                  <div className="h-4 w-full rounded-full bg-muted" />
                  <div className="h-4 w-4/5 rounded-full bg-muted" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  <div className="h-44 rounded-2xl bg-muted" />
                  <div className="space-y-4">
                    <div className="h-24 rounded-2xl bg-muted" />
                    <div className="h-16 rounded-2xl bg-muted" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading material sorting guide…</span>
    </div>
  );
}

function DeckCard({
  item,
  category,
  index,
  total,
  theme,
  active,
}: {
  item: GuideItem;
  category: PublicCategory;
  index: number;
  total: number;
  theme: DeckTheme;
  active: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const reduced = Boolean(reduceMotion);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start 0.96", "start 0.36"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [reduced ? 0 : 32, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduced ? 1 : 0.96, 1]);
  const Icon = item.icon;
  const shownExamples = category.acceptedExamples.slice(0, 6);
  const hiddenExamples = category.acceptedExamples.length - shownExamples.length;
  const cardNumber = String(index + 1).padStart(2, "0");
  const totalNumber = String(total).padStart(2, "0");

  return (
    <div
      ref={cardRef}
      id={`guide-card-${item.id}`}
      data-guide-card={item.id}
      data-active={active ? "true" : "false"}
      className="deck-card scroll-mt-28"
      style={{ "--deck-offset": `${index * 6}px` } as CSSProperties}
    >
      <motion.article
        style={{ y, scale, backgroundColor: theme.bg, color: theme.text }}
        aria-labelledby={`guide-card-title-${item.id}`}
        className="premium-card relative overflow-hidden rounded-[2rem] p-4 ring-1 ring-black/10 sm:rounded-[2.25rem] sm:p-7 lg:rounded-[2.5rem] lg:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-48 rounded-full border-[22px] opacity-60 sm:size-56 sm:border-[26px]"
          style={{ borderColor: theme.softBg }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-40 rounded-full opacity-70 blur-3xl sm:size-48"
          style={{ backgroundColor: theme.softBg }}
        />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-2.5">
              <span
                className="metric rounded-full px-2.5 py-1 text-[9px] font-semibold tracking-[0.14em] uppercase sm:px-3 sm:text-[10px] sm:tracking-[0.16em]"
                style={{
                  backgroundColor: theme.accentBg,
                  color: theme.accentText,
                }}
              >
                Card {cardNumber} / {totalNumber}
              </span>
              <span
                className="metric text-[9px] tracking-[0.12em] uppercase sm:text-[10px] sm:tracking-[0.14em]"
                style={{ color: theme.subtle }}
              >
                {category.name}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl sm:size-12 sm:rounded-2xl"
              style={{ backgroundColor: theme.softBg }}
            >
              <Icon className="size-4 sm:size-5" />
            </span>
          </div>

          <div className="mt-3 grid gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col lg:col-span-5">
              <p
                className="metric hidden text-[10px] font-semibold tracking-[0.16em] uppercase sm:block"
                style={{ color: theme.subtle }}
              >
                Item guide
              </p>
              <h3
                id={`guide-card-title-${item.id}`}
                className="font-display text-2xl leading-[1.04] font-semibold tracking-[-0.04em] text-balance sm:mt-1.5 sm:text-4xl"
              >
                {item.label}
              </h3>

              <div
                className="mt-2 flex items-center gap-2.5 rounded-2xl border p-2 sm:mt-4 sm:gap-3.5 sm:p-3"
                style={{
                  backgroundColor: theme.softBg,
                  borderColor: theme.border,
                }}
              >
                <div className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#E8D9BE] ring-1 ring-black/10 sm:size-[4.5rem]">
                  <Image
                    src={category.image.url}
                    alt={`${category.name} illustration`}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 72px, 44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p
                    className="metric text-[9px] tracking-[0.14em] uppercase sm:text-[10px] sm:tracking-[0.16em]"
                    style={{ color: theme.subtle }}
                  >
                    Belongs with
                  </p>
                  <p className="mt-0.5 font-display text-lg leading-tight font-semibold tracking-[-0.03em] sm:mt-1 sm:text-2xl">
                    {category.name}
                  </p>
                  <p
                    className="metric mt-1 flex flex-wrap items-center gap-x-1.5 text-[10px] sm:mt-1.5 sm:text-xs"
                    style={{ color: theme.subtle }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Icon aria-hidden="true" className="size-3.5" />
                      <span className="hidden sm:inline">{item.label} · </span>
                      {formatTakaFromPoisha(category.pricePerKgPoisha)} / kg
                    </span>
                  </p>
                </div>
              </div>

              <p
                className="mt-4 hidden text-sm leading-relaxed font-medium sm:block"
                style={{ color: theme.subtle }}
              >
                {category.description}
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
              <div
                className="rounded-2xl border p-2.5 sm:p-4"
                style={{
                  backgroundColor: theme.softBg,
                  borderColor: theme.border,
                }}
              >
                <p className="metric text-[9px] font-semibold tracking-[0.14em] uppercase sm:text-[10px] sm:tracking-[0.16em]">
                  Before pickup
                </p>
                <ol className="mt-1.5 space-y-1.5 sm:mt-2.5 sm:space-y-2.5">
                  {item.prep.map((step, stepIndex) => (
                    <li
                      key={step}
                      className="flex gap-2 text-[11px] leading-snug font-medium sm:gap-2.5 sm:text-sm"
                    >
                      <span
                        aria-hidden="true"
                        className="metric flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold sm:size-5 sm:text-[10px]"
                        style={{
                          backgroundColor: theme.accentBg,
                          color: theme.accentText,
                        }}
                      >
                        {stepIndex + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <div
                  className="flex items-start gap-2 rounded-2xl border p-2.5 sm:block sm:p-4"
                  style={{
                    backgroundColor: theme.noteBg,
                    borderColor: theme.border,
                  }}
                >
                  <p className="flex shrink-0 items-center gap-1 text-[9px] font-semibold tracking-[0.12em] uppercase sm:gap-1.5 sm:text-[11px]">
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="size-3.5 shrink-0 sm:size-4"
                    />
                    Keep out
                  </p>
                  <p className="text-[11px] leading-snug font-medium sm:mt-1.5 sm:text-sm sm:leading-relaxed">
                    {item.keepOut}
                  </p>
                </div>

                <div
                  className="flex items-center gap-2 rounded-2xl border px-2.5 py-2 sm:block sm:p-4"
                  style={{
                    backgroundColor: theme.softBg,
                    borderColor: theme.border,
                  }}
                >
                  <p
                    className="metric shrink-0 text-[9px] font-semibold tracking-[0.12em] uppercase sm:text-[10px] sm:tracking-[0.16em]"
                    style={{ color: theme.subtle }}
                  >
                    <span className="sm:hidden">Examples</span>
                    <span className="hidden sm:inline">Accepted examples</span>
                  </p>
                  <ul className="flex min-w-0 flex-1 flex-nowrap gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-2 sm:flex-wrap sm:overflow-visible sm:pb-0">
                    {shownExamples.map((example, exampleIndex) => (
                      <li
                        key={`${example}-${exampleIndex}`}
                        className="whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-xs"
                        style={{
                          backgroundColor: theme.bg,
                          borderColor: theme.border,
                        }}
                      >
                        {example}
                      </li>
                    ))}
                    {hiddenExamples > 0 ? (
                      <li
                        className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] sm:px-2 sm:py-1 sm:text-xs"
                        style={{ color: theme.subtle }}
                      >
                        +{hiddenExamples} more
                      </li>
                    ) : null}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div
            className="mt-5 hidden flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs font-medium sm:flex"
            style={{ borderColor: theme.border, color: theme.subtle }}
          >
            <p>
              General guidance only — the collector&apos;s final check at
              pickup decides what is accepted.
            </p>
            <span className="metric inline-flex items-center gap-1.5 text-[10px] tracking-[0.12em] uppercase">
              {index < total - 1 ? (
                <>
                  Next material
                  <ArrowDownIcon aria-hidden="true" className="size-3.5" />
                </>
              ) : (
                "End of guide"
              )}
            </span>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

/**
 * Extra Home section: an interactive Material Sorting Guide built as a
 * scroll-driven deck of field cards. Items are only offered when their
 * material is an active catalog category, and each card reads the category's
 * live name, rate, image and accepted examples from the public API payload.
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
  const itemKey = availableItems.map((item) => item.id).join("|");
  const deckRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useHydratedReducedMotion();
  const [activeId, setActiveId] = useState(
    () => availableItems[0]?.id ?? "",
  );

  useEffect(() => {
    if (!itemKey) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const deck = deckRef.current;
      if (!deck) return;
      const cards = Array.from(
        deck.querySelectorAll<HTMLElement>("[data-guide-card]"),
      );
      if (cards.length === 0) return;
      const threshold = window.innerHeight * 0.44;
      let current = cards[0]?.dataset.guideCard ?? "";
      for (const card of cards) {
        if (card.getBoundingClientRect().top <= threshold) {
          current = card.dataset.guideCard ?? current;
        }
      }
      setActiveId((previous) => (previous === current ? previous : current));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [itemKey]);

  if (availableItems.length === 0) {
    return <GuideEmptyState />;
  }

  const activeCardId = availableItems.some((item) => item.id === activeId)
    ? activeId
    : (availableItems[0]?.id ?? "");

  function jumpToCard(id: string) {
    setActiveId(id);
    const deck = deckRef.current;
    const card = document.getElementById(`guide-card-${id}`);
    if (!deck || !card) return;
    const index = availableItems.findIndex((item) => item.id === id);
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const stickyTop = (desktop ? 94 : 68) + Math.max(index, 0) * 6;
    const deckTop = deck.getBoundingClientRect().top + window.scrollY;
    const targetTop = Math.max(0, deckTop + card.offsetTop - stickyTop);
    window.scrollTo({
      top: targetTop,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <div className="rounded-[2.25rem] bg-card p-3 text-card-foreground ring-1 ring-foreground/10 sm:rounded-[2.5rem] sm:p-6 lg:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="metric text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            Sorting guide
          </p>
          <h3 className="mt-1.5 font-display text-2xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-3xl">
            Sorting notes for {availableItems.length} everyday items.
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed font-medium text-muted-foreground">
            Scroll through the cards one by one, or jump straight to the item
            you need.
          </p>
        </div>
        <p className="metric inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-accent px-3.5 py-2 text-[10px] font-semibold tracking-[0.12em] text-accent-foreground uppercase ring-1 ring-foreground/10 sm:self-end">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-primary"
          />
          Scroll to browse
          <ArrowDownIcon aria-hidden="true" className="size-3.5" />
        </p>
      </div>

      <div
        role="group"
        aria-label="Jump to a sorting guide card"
        className="mt-5 flex flex-wrap gap-2"
      >
        {availableItems.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeCardId;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              data-guide-item={item.id}
              onClick={() => jumpToCard(item.id)}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-[background-color,border-color,color,box-shadow] duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border/80 bg-muted/35 text-foreground hover:border-primary/40 hover:bg-muted",
              )}
            >
              <Icon aria-hidden="true" className="size-3.5 shrink-0" />
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        ref={deckRef}
        className="relative mt-5 space-y-4 sm:mt-6 sm:space-y-5 lg:mt-8"
        data-sorting-deck
      >
        {availableItems.map((item, index) => {
          const category = categoryBySlug.get(item.slug);
          const theme = DECK_THEMES[index % DECK_THEMES.length];
          if (!category || !theme) return null;
          return (
            <DeckCard
              key={item.id}
              item={item}
              category={category}
              index={index}
              total={availableItems.length}
              theme={theme}
              active={item.id === activeCardId}
            />
          );
        })}
      </div>

      <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed font-medium text-muted-foreground sm:mt-6">
        <span
          aria-hidden="true"
          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
        />
        General guidance only — the collector&apos;s final check at pickup
        decides what is accepted. Cards follow active materials only, so
        you&apos;ll never see a category that isn&apos;t open yet.
      </p>
    </div>
  );
}
