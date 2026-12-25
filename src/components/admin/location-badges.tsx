import {
  CheckIcon,
  CircleDashedIcon,
  CircleOffIcon,
  Link2Icon,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";

/** Active/inactive badge with an icon so status is never colour-only. */
export function LocationStatusBadge({ active }: { active: boolean }) {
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

/** Whether any collection request references this location. */
export function LocationUsageBadge({ inUse }: { inUse: boolean }) {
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
