import {
  CheckIcon,
  CircleDashedIcon,
  CircleOffIcon,
  Link2Icon,
  PowerIcon,
} from "lucide-react";
import { cn } from "cn";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatTakaFromPoisha } from "@/lib/format";

/** Active/inactive badge with an icon so status is never colour-only. */
export function CategoryStatusBadge({ active }: { active: boolean }) {
  return active ? (
    <StatusBadge tone="success" icon={<CheckIcon aria-hidden="true" />}>
      Active
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" icon={<CircleOffIcon aria-hidden="true" />}>
      Inactive
    </StatusBadge>
  );
}

/** Whether any collection request item references this category. */
export function CategoryUsageBadge({ inUse }: { inUse: boolean }) {
  return inUse ? (
    <StatusBadge tone="warning" icon={<Link2Icon aria-hidden="true" />}>
      In use
    </StatusBadge>
  ) : (
    <StatusBadge tone="neutral" icon={<CircleDashedIcon aria-hidden="true" />}>
      Unused
    </StatusBadge>
  );
}

interface CategoryPriceProps {
  poisha: number;
  className?: string;
  size?: "sm" | "lg";
}

/** Live BDT price per kg from integer poisha. */
export function CategoryPrice({
  poisha,
  className,
  size = "sm",
}: CategoryPriceProps) {
  return (
    <span
      className={cn(
        "metric inline-flex items-baseline gap-1 font-semibold tracking-[-0.02em] text-foreground",
        size === "lg" ? "text-2xl" : "text-sm",
        className,
      )}
    >
      {formatTakaFromPoisha(poisha)}
      <span className="text-xs font-normal text-muted-foreground">/ kg</span>
    </span>
  );
}

/**
 * Public catalog status pill used on the details image; includes an icon and
 * text so the state never depends on colour alone.
 */
export function CategoryCatalogPill({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase",
        active
          ? "bg-[#F6F2E8]/95 text-[#10231B]"
          : "bg-[#10231B]/90 text-[#F6F2E8]",
      )}
    >
      {active ? (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#155E43]" />
      ) : (
        <PowerIcon aria-hidden="true" className="size-3" />
      )}
      {active ? "Active · listed publicly" : "Inactive · hidden publicly"}
    </span>
  );
}
